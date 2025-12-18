// ==================== SIGN UP FUNCTION ====================
function signup() {
  const name = document.getElementById('signupName').value;
  const email = document.getElementById('signupEmail').value;
  const password = document.getElementById('signupPassword').value;
  const role = document.getElementById('userRole') ? document.getElementById('userRole').value : 'all';

  // Validation
  if (!name || !email || !password || !role) {
    alert('Please fill all fields!');
    return;
  }

  if (password.length < 6) {
    alert('Password must be at least 6 characters long!');
    return;
  }

  // Check if user already exists
  let users = JSON.parse(localStorage.getItem('redsyncUsers')) || [];
  if (users.find(user => user.email === email)) {
    alert('User already exists! Please login.');
    window.location.href = 'index.html';
    return;
  }

  // Create user object
  const user = {
    name: name,
    email: email,
    password: password,
    role: role,
    joinDate: new Date().toISOString(),
    bloodGroup: '',
    phone: '',
    address: '',
    donations: 0,
    requests: 0,
    volunteerHours: 0
  };

  // Save to localStorage
  users.push(user);
  localStorage.setItem('redsyncUsers', JSON.stringify(users));
  localStorage.setItem('loggedInUser', JSON.stringify(user));

  alert('Registration successful! Welcome to RedSync-LifeSaver.');
  window.location.href = 'redsync.html';
}

// ==================== SIGN IN FUNCTION ====================
function signin() {
  const email = document.getElementById('signinEmail').value;
  const password = document.getElementById('signinPassword').value;

  const users = JSON.parse(localStorage.getItem('redsyncUsers')) || [];
  const user = users.find(user => user.email === email && user.password === password);

  if (user) {
    // Save logged-in user
    localStorage.setItem('loggedInUser', JSON.stringify(user));

    // Update last login
    user.lastLogin = new Date().toISOString();
    localStorage.setItem('redsyncUsers', JSON.stringify(users));

    alert('Login successful! Welcome back, ' + user.name + '!');
    window.location.href = 'redsync.html';
  } else {
    alert('Invalid email or password!');
  }
}

// ==================== CHECK AUTHENTICATION ====================
function checkAuth() {
  const user = JSON.parse(localStorage.getItem('loggedInUser'));
  const currentPage = window.location.pathname;
  
  // If on protected pages and not logged in, redirect to index.html
  const protectedPages = ['redsync.html', 'blood-donation.html', 'food-rescue.html', 'volunteer-hub.html'];
  const isProtectedPage = protectedPages.some(page => currentPage.includes(page));
  
  if (isProtectedPage && !user) {
    alert('Please login first!');
    window.location.href = 'index.html';
    return false;
  }
  
  // If on index.html or signup.html and already logged in, redirect to redsync.html
  if ((currentPage.includes('index.html') || currentPage.includes('signup.html')) && user) {
    window.location.href = 'redsync.html';
    return false;
  }
  
  return user;
}

// ==================== UPDATE USER STATS ====================
function updateUserStats() {
  const user = JSON.parse(localStorage.getItem('loggedInUser'));
  if (!user) return;

  // Update welcome message
  const welcomeElement = document.getElementById('welcome');
  if (welcomeElement) {
    const roleNames = {
      'blood_donor': 'Blood Donor',
      'food_donor': 'Food Donor',
      'volunteer': 'Volunteer',
      'recipient': 'Recipient',
      'all': 'Multi-Role Hero'
    };
    
    welcomeElement.innerHTML = `
      <div style="background: linear-gradient(135deg, #ffebee, #ffcdd2); padding: 30px; border-radius: 15px; margin-bottom: 20px;">
        <h2 style="color: #d32f2f; margin-bottom: 10px;">Welcome back, ${user.name}!</h2>
        <p style="color: #666; font-size: 1.1rem;">Role: <strong>${roleNames[user.role] || 'Member'}</strong></p>
        <p style="color: #666; margin-top: 10px;">Member since: ${new Date(user.joinDate).toLocaleDateString()}</p>
      </div>
      <div class="stats-dashboard" id="userStats">
        <!-- Stats will be populated by JavaScript -->
      </div>
    `;
    
    // Update stats
    const statsElement = document.getElementById('userStats');
    if (statsElement) {
      statsElement.innerHTML = `
        <div class="stat-card">
          <i class="fas fa-tint" style="color: #d32f2f;"></i>
          <div class="stat-number">${user.donations || 0}</div>
          <div class="stat-label">Donations Made</div>
        </div>
        <div class="stat-card">
          <i class="fas fa-hands-helping" style="color: #f57c00;"></i>
          <div class="stat-number">${user.volunteerHours || 0}</div>
          <div class="stat-label">Volunteer Hours</div>
        </div>
        <div class="stat-card">
          <i class="fas fa-heart" style="color: #388e3c;"></i>
          <div class="stat-number">${user.requests || 0}</div>
          <div class="stat-label">Requests Made</div>
        </div>
        <div class="stat-card">
          <i class="fas fa-calendar-alt" style="color: #7b1fa2;"></i>
          <div class="stat-number">${Math.floor((new Date() - new Date(user.joinDate)) / (1000 * 60 * 60 * 24))}</div>
          <div class="stat-label">Days Active</div>
        </div>
      `;
    }
  }
}

// ==================== LOGOUT FUNCTION ====================
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('loggedInUser');
    alert('You have been logged out successfully.');
    window.location.href = 'index.html';
  }
}

// ==================== INITIALIZE PAGE ====================
window.addEventListener('load', function() {
  // Check authentication
  const user = checkAuth();
  
  // Update UI based on authentication
  const userInfoElement = document.querySelector('.user-info');
  
  if (user && userInfoElement) {
    userInfoElement.innerHTML = `
      <span class="welcome-msg">Welcome, ${user.name}!</span>
      <button class="btn-logout" onclick="logout()">
        <i class="fas fa-sign-out-alt"></i> Logout
      </button>
    `;
    
    // Update user stats on redsync.html
    if (window.location.pathname.includes('redsync.html')) {
      updateUserStats();
    }
  }
  
  // Set current year in footer
  const yearElement = document.querySelector('.current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
});

// ==================== FORM VALIDATION ====================
function validateForm() {
  const phone = document.querySelector('[name="phone"]');
  if (phone) {
    phone.addEventListener('input', function(e) {
      this.value = this.value.replace(/[^0-9]/g, '');
      if (this.value.length > 10) {
        this.value = this.value.slice(0, 10);
      }
    });
  }
}

// Initialize form validation
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', validateForm);
} else {
  validateForm();
}


// ==================== ADMIN FUNCTIONS ====================

// Check if user is admin (you can add this to your main dashboard)
function checkIfAdmin() {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    const admin = JSON.parse(localStorage.getItem('redsyncAdmin'));
    
    // If logged in user is admin or if admin session exists
    if ((user && user.role === 'admin') || admin) {
        // Add admin link to navbar (add this in redsync.html)
        const userInfoElement = document.querySelector('.user-info');
        if (userInfoElement && !document.querySelector('.admin-link')) {
            const adminLink = document.createElement('a');
            adminLink.href = 'admin-dashboard.html';
            adminLink.className = 'admin-link';
            adminLink.innerHTML = '<i class="fas fa-user-shield"></i> Admin';
            adminLink.style.marginRight = '15px';
            adminLink.style.color = '#fff';
            adminLink.style.textDecoration = 'none';
            adminLink.style.fontWeight = 'bold';
            
            // Insert before logout button
            const logoutBtn = userInfoElement.querySelector('.btn-logout');
            if (logoutBtn) {
                userInfoElement.insertBefore(adminLink, logoutBtn);
            }
        }
    }
}

// Add this to your window load event in script.js
// In the existing window.addEventListener('load', function() { ... })
// Add this inside:
if (window.location.pathname.includes('redsync.html')) {
    checkIfAdmin();
}