const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

let activeRequests = 0;
let slowTimer = null;
let isSlow = false;
const listeners = new Set();

function notifyListeners() {
  listeners.forEach((fn) => fn(isSlow));
}

export function subscribeServerWakeup(fn) {
  listeners.add(fn);
  fn(isSlow);
  return () => listeners.delete(fn);
}

async function trackedFetch(url, options) {
  activeRequests += 1;
  if (activeRequests === 1 && !slowTimer) {
    slowTimer = setTimeout(() => {
      if (activeRequests > 0) {
        isSlow = true;
        notifyListeners();
      }
    }, 2500);
  }
  try {
    return await fetch(url, options);
  } finally {
    activeRequests = Math.max(0, activeRequests - 1);
    if (activeRequests === 0) {
      if (slowTimer) {
        clearTimeout(slowTimer);
        slowTimer = null;
      }
      if (isSlow) {
        isSlow = false;
        notifyListeners();
      }
    }
  }
}

async function parseResponse(res) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { status: false, message: text || `HTTP ${res.status}` };
  }
}

export async function getJson(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}/${endpoint}`, window.location.origin);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      url.searchParams.set(k, String(v));
    }
  });
  const res = await trackedFetch(url.toString(), { method: 'GET' });
  return parseResponse(res);
}

export async function postForm(endpoint, fields = {}) {
  const body = new URLSearchParams();
  Object.entries(fields).forEach(([k, v]) => {
    if (v !== undefined && v !== null) {
      body.append(k, String(v));
    }
  });
  const res = await trackedFetch(`${BASE_URL}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  return parseResponse(res);
}

export const authApi = {
  login: (email, password) => postForm('login.php', { email, password }),
  registerStudent: (data) => postForm('student_register.php', data),
  registerAlumni: (data) => postForm('alumni_register.php', data),
  registerAdmin: (data) => postForm('admin_register.php', data),
  forgotPassword: (email) => postForm('forgot_password.php', { email }),
  resetPasswordDirect: (email, new_password, user_type) =>
    postForm('reset_password_direct.php', { email, new_password, user_type }),
};

export const statsApi = {
  alumniCount: () => getJson('getalumnicount.php'),
  studentCount: () => getJson('getstudentcount.php'),
  activeEventsCount: () => getJson('getactiveeventscount.php'),
  jobPostsCount: () => getJson('getjobpostscount.php'),
  recentActivity: () => getJson('getrecentactivity.php'),
  menteeCount: (email) => postForm('get_mentee_count.php', { email }),
  jobReferralsCount: (email) => postForm('get_job_referrals_count.php', { email }),
};

export const eventsApi = {
  list: () => getJson('viewevents.php'),
  add: (data) => postForm('addevent.php', data),
  update: (data) => postForm('updateevent.php', data),
  remove: (id) => postForm('deleteevent.php', { id }),
  register: (roll_no, event_id) => postForm('registerevent.php', { roll_no, event_id }),
  myEvents: (roll_no) => postForm('myevents.php', { roll_no }),
};

export const jobsApi = {
  list: () => getJson('viewjobs.php'),
  add: (data) => postForm('addjobs.php', data),
  update: (data) => postForm('updatejobs.php', data),
  remove: (id) => postForm('deletejobs.php', { id }),
  apply: (data) => postForm('submit_job_application.php', data),
};

export const announcementsApi = {
  list: (usertype) => getJson('viewannouncement.php', usertype ? { usertype } : {}),
  add: (data) => postForm('addannouncement.php', data),
  update: (data) => postForm('updateannouncement.php', data),
  remove: (id) => postForm('deleteannouncement.php', { id }),
};

export const mentorshipApi = {
  allRequests: () => getJson('viewmentor.php'),
  availableMentors: () => getJson('get_available_mentors.php'),
  updateMentorStatus: (roll_no, status) => postForm('updatementorstatus.php', { roll_no, status }),
  applyAsMentor: (data) => postForm('alumnimentorrequest.php', data),
  myMentorStatus: (roll_no) => postForm('get_my_mentor_status.php', { roll_no }),
  mentees: (mentor_roll_no) => postForm('get_mentees.php', { mentor_roll_no }),
  updateMenteeStatus: (mentee_id, status) => postForm('updatementeestatus.php', { mentee_id, status }),
  requestMentorship: (data) => postForm('request_mentorship.php', data),
  myRequests: (roll_no) => postForm('get_my_mentor_requests.php', { roll_no }),
};

export const directoryApi = {
  alumniDirectory: () => getJson('view_alumni_directory.php'),
  allAlumni: () => getJson('get_alumni.php'),
  allStudents: () => getJson('getstudents.php'),
};

export const communitiesApi = {
  list: () => getJson('view_communities.php'),
  myCommunities: (roll_no) => postForm('view_my_communities.php', { roll_no }),
  create: (data) => postForm('create_community.php', data),
  join: (roll_no, community_id) => postForm('join_community.php', { roll_no, community_id }),
  posts: (community_id, roll_no) => postForm('get_community_posts.php', { community_id, roll_no }),
  createPost: (community_id, roll_no, content) =>
    postForm('create_community_post.php', { community_id, roll_no, content }),
  likePost: (post_id, roll_no) => postForm('like_community_post.php', { post_id, roll_no }),
};

export const fundsApi = {
  list: () => getJson('viewfund.php'),
  add: (data) => postForm('addfund.php', data),
  update: (data) => postForm('updatefund.php', data),
  remove: (id) => postForm('deletefund.php', { id }),
};

export const profileApi = {
  getAlumni: (roll_no) => postForm('get_alumni_profile.php', { roll_no }),
  updateAlumni: (data) => postForm('update_alumni_profile.php', data),
  updateStudent: (data) => postForm('update_student_profile.php', data),
};
