const signupForm = document.querySelector(".signup-box");

signupForm.addEventListener("submit", (e)=>{

    e.preventDefault();

    const username = document.querySelector(
        'input[type="text"]'
    ).value;

    const email = document.querySelector(
        'input[type="email"]'
    ).value;

    const password = document.querySelector(
        'input[type="password"]'
    ).value;

    if(
        username === "" ||
        email === "" ||
        password === ""
    ){

        alert("Please fill all fields");

        return;
    }

    alert("Account Created Successfully");

    window.location.href = "login.html";

});