// Navigation Functions

function goToLogin(){

    window.location.href = "login.html";

}

function goToSignup(){

    window.location.href = "signup.html";

}

function goToUpload(){

    window.location.href = "upload.html";

}

// Profile Show Logic

const username = localStorage.getItem(
    "username"
);

const authButtons = document.getElementById(
    "authButtons"
);

const profileSection = document.getElementById(
    "profileSection"
);

if(username){

    // Hide Login Signup

    authButtons.style.display = "none";

    // Show Profile

    profileSection.innerHTML = `

        <div class="profile-navbar"
        onclick="goToProfile()">

           <img
    src="assets/image/Doraemon_character.png.webp"
    class="profile-img"
/>

            <span>${username}</span>

            <button class="logout-btn"
            onclick="logout(event)">
                Logout
            </button>

        </div>

    `;
}

// Open Profile

function goToProfile(){

    window.location.href = "profile.html";

}

// Logout

function logout(event){

    event.stopPropagation();

    localStorage.removeItem("username");

    window.location.reload();

}