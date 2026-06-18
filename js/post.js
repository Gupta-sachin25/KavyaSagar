const likeBtn = document.getElementById("likeBtn");

likeBtn.addEventListener("click", ()=>{

    likeBtn.innerHTML = "❤ Liked";

    likeBtn.style.background = "red";

    likeBtn.style.color = "white";

});