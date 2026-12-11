<?php
/**
 * Neon PostgreSQL connection + mysqli-compatible wrapper (PDO pgsql).
 * Reads DATABASE_URL from environment or backend/.env.
 */

if (php_sapi_name() !== 'cli' && !headers_sent()) {
    header("Access-Control-Allow-Origin: *");
    header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization, User-Email, X-Requested-With");
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

if (!defined('MYSQLI_ASSOC')) {
    define('MYSQLI_ASSOC', 1);
}

if (!function_exists('loadEnvFile')) {
    function loadEnvFile(string $path): void {
        if (!file_exists($path)) {
            return;
        }
        $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        foreach ($lines as $line) {
            $trimmed = trim($line);
            if ($trimmed === '' || strpos($trimmed, '#') === 0) {
                continue;
            }
            $pos = strpos($trimmed, '=');
            if ($pos === false) {
                continue;
            }
            $key = trim(substr($trimmed, 0, $pos));
            $val = trim(substr($trimmed, $pos + 1));
            $val = trim($val, "\"'");
            if (getenv($key) === false) {
                putenv("$key=$val");
                $_ENV[$key] = $val;
            }
        }
    }
}

loadEnvFile(__DIR__ . '/.env');

class PgMysqliResult {
    /** @var array<int, array<string, mixed>> */
    private array $rows;
    private int $index = 0;
    public int $num_rows = 0;

    /** @param array<int, array<string, mixed>> $rows */
    public function __construct(array $rows) {
        $this->rows = $rows;
        $this->num_rows = count($rows);
    }

    public function fetch_assoc(): ?array {
        if ($this->index >= $this->num_rows) {
            return null;
        }
        return $this->rows[$this->index++];
    }

    public function fetch_row(): ?array {
        $assoc = $this->fetch_assoc();
        return $assoc === null ? null : array_values($assoc);
    }

    public function fetch_array(): ?array {
        return $this->fetch_assoc();
    }

    public function fetch_all(int $mode = MYSQLI_ASSOC): array {
        return $this->rows;
    }

    public function free(): void {
        $this->rows = [];
        $this->num_rows = 0;
    }

    public function close(): void {
        $this->free();
    }
}

class PgMysqliStmt {
    private PDO $pdo;
    private PgMysqliCompat $conn;
    private string $sql;
    /** @var array<int, mixed> */
    private array $params = [];
    /** @var array<int, mixed> */
    private array $boundResults = [];
    private ?PgMysqliResult $result = null;

    public string $error = '';
    public int $errno = 0;
    public int $num_rows = 0;
    public int $affected_rows = 0;
    public int $insert_id = 0;

    public function __construct(PDO $pdo, PgMysqliCompat $conn, string $sql) {
        $this->pdo = $pdo;
        $this->conn = $conn;
        $this->sql = $sql;
    }

    public function bind_param(string $types, mixed &...$vars): bool {
        $this->params = [];
        foreach ($vars as &$v) {
            $this->params[] = &$v;
        }
        return true;
    }

    public function bind_result(mixed &...$vars): bool {
        $this->boundResults = [];
        foreach ($vars as &$v) {
            $this->boundResults[] = &$v;
        }
        return true;
    }

    public function execute(): bool {
        try {
            $sqlToRun = $this->sql;
            $isInsert = (bool)preg_match('/^\s*INSERT\s+INTO\s+(admins|alumni|alumni_directory|announcements|communities|community_members|community_posts|post_likes|events|event_registrations|funds|jobs|job_applications|mentee_requests|students|users|mentor_requests|password_resets)\b/i', $sqlToRun);
            $addedReturning = false;
            if ($isInsert && !preg_match('/\bRETURNING\b/i', $sqlToRun)) {
                $sqlToRun = rtrim($sqlToRun, " \t\n\r;") . ' RETURNING id';
                $addedReturning = true;
            }

            $stmt = $this->pdo->prepare($sqlToRun);
            $values = [];
            foreach ($this->params as $p) {
                $values[] = $p;
            }
            $ok = $stmt->execute($values);
            $this->affected_rows = $stmt->rowCount();
            $this->conn->affected_rows = $this->affected_rows;

            if ($addedReturning) {
                $row = $stmt->fetch(PDO::FETCH_ASSOC);
                $lastId = isset($row['id']) ? (int)$row['id'] : 0;
                $this->insert_id = $lastId;
                $this->conn->insert_id = $lastId;
                $this->result = new PgMysqliResult([]);
                $this->num_rows = 0;
            } elseif ($stmt->columnCount() > 0) {
                $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $this->result = new PgMysqliResult($rows);
                $this->num_rows = $this->result->num_rows;
            } else {
                $this->result = new PgMysqliResult([]);
                $this->num_rows = 0;
            }
            return $ok;
        } catch (PDOException $e) {
            $this->error = $e->getMessage();
            $this->errno = (int)$e->getCode();
            $this->conn->error = $this->error;
            $this->conn->errno = $this->errno;
            return false;
        }
    }

    public function get_result(): PgMysqliResult|false {
        return $this->result ?? new PgMysqliResult([]);
    }

    public function store_result(): bool {
        return true;
    }

    public function fetch(): ?bool {
        if ($this->result === null) {
            return null;
        }
        $row = $this->result->fetch_row();
        if ($row === null) {
            return null;
        }
        foreach ($this->boundResults as $i => &$var) {
            $var = $row[$i] ?? null;
        }
        return true;
    }

    public function close(): bool {
        return true;
    }
}

class PgMysqliCompat {
    public PDO $pdo;
    public string $error = '';
    public int $errno = 0;
    public int $affected_rows = 0;
    public int $insert_id = 0;

    public function __construct(PDO $pdo) {
        $this->pdo = $pdo;
    }

    private function normalizeSql(string $sql): string {
        return str_replace('`', '', $sql);
    }

    public function prepare(string $sql): PgMysqliStmt|false {
        $normalized = $this->normalizeSql($sql);
        return new PgMysqliStmt($this->pdo, $this, $normalized);
    }

    public function query(string $sql): PgMysqliResult|bool {
        $normalized = $this->normalizeSql($sql);
        $isInsert = (bool)preg_match('/^\s*INSERT\s+INTO\s+(admins|alumni|alumni_directory|announcements|communities|community_members|community_posts|post_likes|events|event_registrations|funds|jobs|job_applications|mentee_requests|students|users|mentor_requests|password_resets)\b/i', $normalized);
        $addedReturning = false;
        if ($isInsert && !preg_match('/\bRETURNING\b/i', $normalized)) {
            $normalized = rtrim($normalized, " \t\n\r;") . ' RETURNING id';
            $addedReturning = true;
        }
        try {
            $stmt = $this->pdo->query($normalized);
            if ($stmt === false) {
                return false;
            }
            $this->affected_rows = $stmt->rowCount();
            if ($addedReturning) {
                $row = $stmt->fetch(PDO::FETCH_ASSOC);
                $this->insert_id = isset($row['id']) ? (int)$row['id'] : 0;
                return true;
            }
            if ($stmt->columnCount() > 0) {
                return new PgMysqliResult($stmt->fetchAll(PDO::FETCH_ASSOC));
            }
            return true;
        } catch (PDOException $e) {
            $this->error = $e->getMessage();
            $this->errno = (int)$e->getCode();
            return false;
        }
    }

    public function real_escape_string(string $str): string {
        $quoted = $this->pdo->quote($str);
        if (strlen($quoted) >= 2 && $quoted[0] === "'" && $quoted[strlen($quoted) - 1] === "'") {
            return substr($quoted, 1, -1);
        }
        return $quoted;
    }

    public function escape_string(string $str): string {
        return $this->real_escape_string($str);
    }

    public function begin_transaction(): bool {
        return $this->pdo->beginTransaction();
    }

    public function commit(): bool {
        return $this->pdo->commit();
    }

    public function rollback(): bool {
        return $this->pdo->rollBack();
    }

    public function set_charset(string $charset): bool {
        return true;
    }

    public function close(): bool {
        return true;
    }
}

$databaseUrl = getenv('DATABASE_URL');

if (!$databaseUrl) {
    header("Content-Type: application/json");
    echo json_encode([
        "status" => false,
        "message" => "DATABASE_URL is not configured. Set DATABASE_URL in environment or backend/.env."
    ]);
    exit;
}

$parts = parse_url($databaseUrl);
if ($parts === false || !isset($parts['host'], $parts['path'])) {
    header("Content-Type: application/json");
    echo json_encode([
        "status" => false,
        "message" => "Invalid DATABASE_URL format."
    ]);
    exit;
}

$host = $parts['host'];
$port = $parts['port'] ?? 5432;
$dbName = ltrim($parts['path'], '/');
$user = $parts['user'] ?? '';
$pass = $parts['pass'] ?? '';

$queryParams = [];
if (isset($parts['query'])) {
    parse_str($parts['query'], $queryParams);
}
$sslmode = $queryParams['sslmode'] ?? 'require';

$dsn = "pgsql:host=$host;port=$port;dbname=$dbName;sslmode=$sslmode";
if (!empty($queryParams['options'])) {
    $dsn .= ";options='" . $queryParams['options'] . "'";
}

$pdoOptions = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $pdoOptions);
    $conn = new PgMysqliCompat($pdo);
} catch (PDOException $e) {
    // Fallback for older libpq clients (e.g. XAMPP) that lack SNI support
    if (empty($queryParams['options']) && strpos($host, '.neon.tech') !== false && strpos($e->getMessage(), 'Endpoint ID') !== false) {
        $endpointId = explode('.', $host)[0];
        try {
            $pdo = new PDO($dsn . ";options='endpoint=" . $endpointId . "'", $user, $pass, $pdoOptions);
            $conn = new PgMysqliCompat($pdo);
        } catch (PDOException $e2) {
            header("Content-Type: application/json");
            echo json_encode([
                "status" => false,
                "message" => "Database connection failed: " . $e2->getMessage()
            ]);
            exit;
        }
    } else {
        header("Content-Type: application/json");
        echo json_encode([
            "status" => false,
            "message" => "Database connection failed: " . $e->getMessage()
        ]);
        exit;
    }
}
?>
