const publishBtn = document.querySelector("button");

publishBtn.addEventListener("click", ()=>{

    const title = document.querySelector(
        'input[type="text"]'
    ).value;

    const content = document.querySelector(
        "textarea"
    ).value;

    const category = document.querySelector(
        "select"
    ).value;

    if(title === "" || content === ""){

        alert("Please write something");

        return;
    }

    alert(
        `Story Published Successfully
Category: ${category}`
    );

    document.querySelector(
        'input[type="text"]'
    ).value = "";

    document.querySelector(
        "textarea"
    ).value = "";

});