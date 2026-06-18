const postsContainer = document.getElementById(
    "postsContainer"
);

let postCount = 1;

window.addEventListener("scroll", ()=>{

    if(
        window.innerHeight + window.scrollY
        >= document.body.offsetHeight - 100
    ){

        for(let i = 0; i < 3; i++){

            postCount++;

            const card = document.createElement("div");

            card.classList.add("post-card");

            card.innerHTML = `

                <div class="post-top">

                    <div class="user-info">

                        <img src="assets/image/Doraemon_character.png.webp" />

                        <div>
                            <h4>User ${postCount}</h4>
                            <span>Just now</span>
                        </div>

                    </div>

                    <i class="fa-regular fa-bookmark"></i>

                </div>

                <h3>New Story ${postCount}</h3>

                <p>
                    Here is the new storyyyyyyy
                </p>

                <div class="post-bottom">

                    <div class="likes-comments">

                        <span>
                            <i class="fa-solid fa-heart"></i>
                            ${Math.floor(Math.random()*100)}
                        </span>

                        <span>
                            <i class="fa-regular fa-comment"></i>
                            ${Math.floor(Math.random()*20)}
                        </span>

                    </div>

                    <a href="post.html">
                        Read more →
                    </a>

                </div>

            `;

            postsContainer.appendChild(card);

        }

    }

});