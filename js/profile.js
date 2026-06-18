// alert("profile.js loaded");
const profileCards = document.querySelectorAll(
    ".profile-card"
);

profileCards.forEach((card)=>{

    card.addEventListener("click", ()=>{
alert("profile.js loaded");
       // console.log("clicked")
       window.location.href = "post.html";

    });

});