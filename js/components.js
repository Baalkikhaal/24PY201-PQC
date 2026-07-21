/* ======================================
   PQC Components
====================================== */

document.addEventListener("DOMContentLoaded",()=>{

/* Make every external link
   open in new tab */

document.querySelectorAll("a[href^='http']").forEach(link=>{

    link.target="_blank";

});

/* Add loading="lazy"
   to all images */

document.querySelectorAll("img").forEach(img=>{

    img.loading="lazy";

});

});