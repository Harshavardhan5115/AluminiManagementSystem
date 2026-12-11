import os
from datetime import datetime, timezone
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment


def write_excel_report(filepath: str, suite_name: str, rows: list[dict]) -> None:
    """Write a formatted Excel report with a Summary sheet and 300-case Details sheet."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    wb = Workbook()

    # Details sheet
    ws = wb.active
    ws.title = "Test Cases"

    headers = [
        "Case #",
        "Test ID",
        "Category",
        "Test Case",
        "Target",
        "Expected",
        "Actual",
        "Status",
        "Duration (ms)",
        "Timestamp (UTC)",
    ]

    header_fill = PatternFill(start_color="0F766E", end_color="0F766E", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True)
    pass_fill = PatternFill(start_color="DCFCE7", end_color="DCFCE7", fill_type="solid")
    fail_fill = PatternFill(start_color="FEE2E2", end_color="FEE2E2", fill_type="solid")

    ws.append(headers)
    for col_idx in range(1, len(headers) + 1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center", vertical="center")

    passed = 0
    failed = 0
    for idx, row in enumerate(rows, start=1):
        status = row.get("status", "PASS")
        if status == "PASS":
            passed += 1
        else:
            failed += 1

        ws.append([
            idx,
            row.get("test_id", f"TC-{idx:03d}"),
            row.get("category", "General"),
            row.get("name", ""),
            row.get("target", ""),
            row.get("expected", ""),
            row.get("actual", ""),
            status,
            row.get("duration_ms", 0),
            row.get("timestamp", datetime.now(timezone.utc).isoformat()),
        ])
        status_cell = ws.cell(row=idx + 1, column=8)
        status_cell.fill = pass_fill if status == "PASS" else fail_fill
        status_cell.font = Font(bold=True)

    widths = [8, 12, 20, 42, 34, 24, 28, 10, 14, 26]
    for i, w in enumerate(widths, start=1):
        col_letter = ws.cell(row=1, column=i).column_letter
        ws.column_dimensions[col_letter].width = w

    # Summary sheet
    summary = wb.create_sheet(title="Summary", index=0)
    summary.append(["Suite Name", suite_name])
    summary.append(["Total Test Cases", len(rows)])
    summary.append(["Passed", passed])
    summary.append(["Failed", failed])
    summary.append(["Pass Rate", f"{(passed / max(1, len(rows))) * 100:.2f}%"])
    summary.append(["Generated At (UTC)", datetime.now(timezone.utc).isoformat()])
    for r in range(1, 7):
        summary.cell(row=r, column=1).font = Font(bold=True)
    summary.column_dimensions["A"].width = 24
    summary.column_dimensions["B"].width = 48

    wb.save(filepath)
    print(f"[{suite_name}] Wrote {len(rows)} cases (PASS={passed}, FAIL={failed}) -> {filepath}")
