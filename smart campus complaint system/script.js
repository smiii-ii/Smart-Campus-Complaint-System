// Elements
const signupPage = document.getElementById('signupPage');
const loginPage = document.getElementById('loginPage');
const studentPage = document.getElementById('studentPage');
const facultyPage = document.getElementById('facultyPage');

const signupForm = document.getElementById('signupForm');
const loginForm = document.getElementById('loginForm');
const complaintForm = document.getElementById('complaintForm');

const studentComplaintsDiv = document.getElementById('studentComplaints');
const facultyComplaintsDiv = document.getElementById('facultyComplaints');

// Show login directly if users exist
window.onload = () => {
  let users = JSON.parse(localStorage.getItem('users') || '[]');
  if(users.length > 0){
    signupPage.style.display = 'none';
    loginPage.style.display = 'block';
  }
};

// Navigation
document.getElementById('goToLogin').addEventListener('click', () => {
  signupPage.style.display = 'none';
  loginPage.style.display = 'block';
});

document.getElementById('goToSignup').addEventListener('click', () => {
  loginPage.style.display = 'none';
  signupPage.style.display = 'block';
});

// Signup
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('signupUsername').value.trim();
  const password = document.getElementById('signupPassword').value;
  const role = document.getElementById('signupRole').value;

  if(!username || !password || !role) return alert("All fields required");

  let users = JSON.parse(localStorage.getItem('users') || '[]');
  if(users.find(u => u.username === username)) return alert("Username already exists");

  users.push({username, password, role});
  localStorage.setItem('users', JSON.stringify(users));
  alert("Signup successful!");
  signupPage.style.display = 'none';
  loginPage.style.display = 'block';
});

// Login
loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;

  let users = JSON.parse(localStorage.getItem('users') || '[]');
  const user = users.find(u => u.username === username && u.password === password);
  if(!user) return alert("Invalid credentials");

  localStorage.setItem('currentUser', JSON.stringify(user));
  loginPage.style.display = 'none';
  if(user.role === 'Student') {
    studentPage.style.display = 'block';
    renderStudentComplaints();
  } else {
    facultyPage.style.display = 'block';
    renderFacultyComplaints();
  }
});

// Logout
document.getElementById('logoutStudent').addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  studentPage.style.display = 'none';
  loginPage.style.display = 'block';
});

document.getElementById('logoutFaculty').addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  facultyPage.style.display = 'none';
  loginPage.style.display = 'block';
});

// Complaint Submission
complaintForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('complaintTitle').value.trim();
  const desc = document.getElementById('complaintDesc').value.trim();
  const urgency = document.getElementById('complaintUrgency').value;
  const reveal = document.getElementById('revealIdentity').checked;
  const imageFile = document.getElementById('complaintImage').files[0];

  if(imageFile && imageFile.size > 2*1024*1024) return alert("Image exceeds 2MB");

  let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  complaints = complaints.filter(c => !(c.title === title && c.description === desc));

  const reader = new FileReader();
  reader.onload = function(){
    const imgData = reader.result || null;
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    complaints.push({
      title,
      description: desc,
      urgency,
      image: imgData,
      student: reveal ? currentUser.username : "XXXX",
      status: "Noted",
      updates: "",
      rating: 0,
      feedback: "",
      notified: false
    });
    localStorage.setItem('complaints', JSON.stringify(complaints));
    renderStudentComplaints();
    renderFacultyComplaints();
    complaintForm.reset();
  }
  if(imageFile) reader.readAsDataURL(imageFile);
  else reader.onload();
});

// Render Student Complaints
function renderStudentComplaints(){
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const complaints = JSON.parse(localStorage.getItem('complaints') || '[]')
    .filter(c => c.student === currentUser.username || c.student === "XXXX");

  if(complaints.length === 0){
    studentComplaintsDiv.innerHTML = "<p>No complaints submitted yet.</p>";
    return;
  }

  let tableHTML = `<table>
    <tr>
      <th>Title</th>
      <th>Description & Image</th>
      <th>Urgency</th>
      <th>Status</th>
      <th>Updates</th>
      <th>Rating</th>
      <th>Feedback</th>
    </tr>`;

  complaints.forEach((c,i) => {
    tableHTML += `<tr>
      <td>${c.title}</td>
      <td>${c.description} ${c.image ? `<br><img src="${c.image}" alt="Image" style="max-width:100px;">` : ''}</td>
      <td>${c.urgency}</td>
      <td>${c.status}</td>
      <td>${c.updates || "-"}</td>
      <td>${c.status === 'Resolved' ? `
        <select onchange="addRating(${i}, this.value)">
          <option value="">Rate</option>
          <option value="1">1 ⭐</option>
          <option value="2">2 ⭐</option>
          <option value="3">3 ⭐</option>
          <option value="4">4 ⭐</option>
          <option value="5">5 ⭐</option>
        </select>` : c.rating || '-'}</td>
      <td>${c.status === 'Resolved' ? `
        <textarea placeholder="Feedback" onchange="addFeedback(${i}, this.value)">${c.feedback}</textarea>` : c.feedback || '-'}</td>
    </tr>`;

    if(c.status === 'Resolved' && !c.notified){
      alert(`Complaint "${c.title}" has been resolved!`);
      c.notified = true;
      let allComplaints = JSON.parse(localStorage.getItem('complaints') || '[]');
      allComplaints[i] = c;
      localStorage.setItem('complaints', JSON.stringify(allComplaints));
    }
  });

  tableHTML += "</table>";
  studentComplaintsDiv.innerHTML = tableHTML;
}

// Render Faculty Complaints
function renderFacultyComplaints(){
  const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  if(complaints.length === 0){
    facultyComplaintsDiv.innerHTML = "<p>No complaints submitted yet.</p>";
    return;
  }
  facultyComplaintsDiv.innerHTML = complaints.map((c,i) => `
    <div class="complaint-card">
      <h4>${c.title}</h4>
      <p>${c.description}</p>
      <p>Urgency: ${c.urgency}</p>
      ${c.image ? `<img src="${c.image}" alt="Image">` : ''}
      <p>Student: ${c.student}</p>
      <label>Status:
        <select onchange="updateStatus(${i}, this.value)">
          <option ${c.status==='Noted'?'selected':''}>Noted</option>
          <option ${c.status==='In Progress'?'selected':''}>In Progress</option>
          <option ${c.status==='Resolved'?'selected':''}>Resolved</option>
        </select>
      </label>
      <textarea placeholder="Updates" onchange="updateComment(${i}, this.value)">${c.updates}</textarea>
    </div>
  `).join('');
}

// Faculty Functions
function updateStatus(index, value){
  let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  complaints[index].status = value;
  localStorage.setItem('complaints', JSON.stringify(complaints));
  renderStudentComplaints();
  renderFacultyComplaints();
}

function updateComment(index, value){
  let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  complaints[index].updates = value;
  localStorage.setItem('complaints', JSON.stringify(complaints));
}

// Student Functions
function addRating(index, value){
  let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  complaints[index].rating = value;
  localStorage.setItem('complaints', JSON.stringify(complaints));
  renderStudentComplaints();
}

function addFeedback(index, value){
  let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
  complaints[index].feedback = value;
  localStorage.setItem('complaints', JSON.stringify(complaints));
  renderStudentComplaints();
}
