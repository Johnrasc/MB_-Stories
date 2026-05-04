/**
 * MB Story Library - Interactive Script
 * Senior Frontend Core - v2.0.26
 */

document.addEventListener('DOMContentLoaded', () => {
    //Register GSAP Plugins
    gsap.registerPlugin(ScrollTrigger);

    //Initial Page Load Sequence
    const initEntrance = () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" } });

        tl.to(".is-loading", { opacity: 1, duration: 1 })
          .from(".library-header", { y: -100, opacity: 0, duration: 1.2 }, "-=0.5")
          .from(".story-card", { 
              y: 100, 
              opacity: 0, 
              stagger: 0.2, 
              duration: 1.5 
          }, "-=0.8");

       
        tl.from(".library-footer", { 
            opacity: 0, 
            y: 30, 
            duration: 1.2 
        }, "-=1");
    };

    //Dynamic 3D Hover Tracking
    const init3DEffects = () => {
        const cards = document.querySelectorAll('.story-card');

        cards.forEach(card => {
            const bundle = card.querySelector('.book-bundle');
            
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Calculate rotation based on mouse position relative to card center
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = (y - centerY) / 15; 
                const rotateY = (centerX - x) / 15;

                gsap.to(bundle, {
                    rotationX: rotateX,
                    rotationY: rotateY,
                    duration: 0.5,
                    ease: "power2.out"
                });
            });

            card.addEventListener('mouseleave', () => {
                gsap.to(bundle, {
                    rotationX: 2, // Matches the new subtle CSS baseline
                    rotationY: -12, 
                    duration: 0.8,
                    ease: "elastic.out(1, 0.5)"
                });
            });
        });
    };

    //Parallax Scroll Logic
    const initParallax = () => {
        gsap.utils.toArray(".story-card").forEach(card => {
            const speed = card.dataset.speed || 0.1;
            
            gsap.to(card, {
                scrollTrigger: {
                    trigger: card,
                    start: "top bottom",
                    end: "bottom top",
                    scrub: true
                },
                y: -100 * speed,
                ease: "none"
            });
        });
    };

    //PDF Modal Management - Fixed for dynamic path loading
    const initModal = () => {
        const modal = document.getElementById('pdfModal');
        const viewport = document.querySelector('.reader-viewport');
        const cards = document.querySelectorAll('.story-card');
        const closeBtn = document.querySelector('.close-trigger');

        const openReader = (path) => {
            // Clear current viewer to force a fresh reload of the new PDF
            viewport.innerHTML = ''; 

            // Create new object element dynamically
            const newPdfObject = document.createElement('object');
            newPdfObject.id = 'pdfObject';
            newPdfObject.type = 'application/pdf';
            newPdfObject.data = path;
            
            // Add fallback link
            newPdfObject.innerHTML = `
                <div class="fallback-message">
                    <p>Digital archive unavailable in-browser.</p>
                    <a href="${path}" class="btn-primary" target="_blank">Download PDF Copy</a>
                </div>`;

            viewport.appendChild(newPdfObject);
            modal.showModal(); // Uses native dialog API
            
            gsap.fromTo(".modal-wrapper", 
                { y: 50, opacity: 0 }, 
                { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
            );
            document.body.style.overflow = 'hidden';
        };

        const closeReader = () => {
            gsap.to(".modal-wrapper", {
                y: 50,
                opacity: 0,
                duration: 0.4,
                onComplete: () => {
                    modal.close();
                    viewport.innerHTML = ''; // Clean memory on close
                    document.body.style.overflow = 'auto';
                }
            });
        };

        // Attach listeners using event delegation/closest logic
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                // Ensure we get the data-pdf
                const targetCard = e.target.closest('.story-card');
                const path = targetCard.getAttribute('data-pdf');
                if (path) openReader(path);
            });
            
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    const path = e.currentTarget.getAttribute('data-pdf');
                    openReader(path);
                }
            });
        });

        closeBtn.addEventListener('click', closeReader);
        
        // Close on backdrop
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeReader();
        });
    };

    // Search functionality with cinematic filtering
    const initSearch = () => {
        const searchInput = document.getElementById('storySearch');
        const cards = document.querySelectorAll('.story-card');

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();

            cards.forEach(card => {
                const title = card.querySelector('.story-title').innerText.toLowerCase();
                const excerpt = card.querySelector('.story-excerpt').innerText.toLowerCase();
                
                // Check if query matches title or description
                const isMatch = title.includes(query) || excerpt.includes(query);

                if (isMatch) {
                    // Smoothly restore matching cards
                    gsap.to(card, {
                        display: "flex",
                        opacity: 1,
                        scale: 1,
                        duration: 0.4,
                        ease: "power2.out"
                    });
                } else {
                    // Smoothly fade out non-matching cards
                    gsap.to(card, {
                        opacity: 0,
                        scale: 0.95,
                        duration: 0.4,
                        ease: "power2.in",
                        onComplete: () => {
                            card.style.display = "none";
                        }
                    });
                }
            });
            
            ScrollTrigger.refresh();
        });
    };

    // CALL THE NEW FUNCTION AT THE BOTTOM
    initSearch();

    // Initialize all modules
    initEntrance();
    init3DEffects();
    initParallax();
    initModal();
});