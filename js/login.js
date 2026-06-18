const loginForm = document.querySelector(
    ".login-box"
);

loginForm.addEventListener("submit",(e)=>{

    e.preventDefault();

    const email = document.querySelector(
        'input[type="email"]'
    ).value;

    const password = document.querySelector(
        'input[type="password"]'
    ).value;

    if(email === "" || password === ""){

        alert("Please fill all fields");

        return;
    }



    localStorage.setItem(
        "username",
        "Sachin Gupta"
    );

    alert("Login Successful");

    window.location.href = "index.html";

});