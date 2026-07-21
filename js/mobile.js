/* ============================================
   PQC Mobile Support
============================================ */

(function(){

const mobileWidth = 900;

function updateMode(){

    if(window.innerWidth <= mobileWidth){

        document.body.classList.add("mobile");

    }

    else{

        document.body.classList.remove("mobile");

    }

}

updateMode();

window.addEventListener("resize",updateMode);

})();