// Custom Script for CodeTech Replica
console.log("CodeTech Custom Script Loaded");

function updateProjectCount() {
    // Find all elements containing "Projects Delivered"
    const iterator = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = iterator.nextNode()) {
        if (node.nodeValue.includes("Projects Delivered")) {
            const parent = node.parentElement;

            // Strategy 1: Look for previous element sibling (e.g. <h2>100</h2><p>Projects</p>)
            let target = parent.previousElementSibling;

            // Strategy 2: Look for number inside the same container (e.g. <div>100 Projects</div>)
            if (!target && /\d+/.test(parent.innerText)) {
                // If the parent has the number, replace the number part
                // This is risky without regex, but let's try to just find the number node
            }

            // Strategy 3: Traverse up and look for a number in the container
            if (!target) {
                const container = parent.parentElement;
                if (container) {
                    // Look for any child with a number
                    const numberNode = Array.from(container.children).find(c => /\d+/.test(c.innerText) && c !== parent);
                    if (numberNode) target = numberNode;
                }
            }

            if (target && /\d+/.test(target.innerText)) {
                // Check if we haven't already updated it
                if (target.innerText !== "5") {
                    console.log("Found target number:", target.innerText);
                    target.innerText = "5";
                }
            }
        }

        if (node.nodeValue.includes("Countries Served")) {
            const parent = node.parentElement;
            let target = parent.previousElementSibling;

            if (!target && /\d+/.test(parent.innerText)) {
                // Strategy 2
            }

            if (!target) {
                const container = parent.parentElement;
                if (container) {
                    const numberNode = Array.from(container.children).find(c => /\d+/.test(c.innerText) && c !== parent);
                    if (numberNode) target = numberNode;
                }
            }

            if (target && /\d+/.test(target.innerText)) {
                if (target.innerText !== "6+") {
                    console.log("Found target number for Countries Served:", target.innerText);
                    target.innerText = "6+";
                }
            }
        }

        // Search for Contact info to debug
        if (node.nodeValue.includes("Contact")) {
            console.log("Found 'Contact' text:", node.parentElement);
        }
        if (/\d{10}/.test(node.nodeValue)) {
            console.log("Found existing phone number:", node.nodeValue);
        }

        // Search for "Contact" and append number if it looks like a header or label
        if (node.nodeValue.includes("Contact Us") || node.nodeValue.includes("Get in Touch")) {
            // Avoid adding it multiple times
            if (!node.parentElement.innerText.includes("9580114085")) {
                console.log("Found Contact header, appending number");
                // Create a number element if not present
                const numberSpan = document.createElement("div");
                numberSpan.innerText = " 📞 9580114085";
                numberSpan.style.color = "#4cc9f0";
                numberSpan.style.fontSize = "1rem";
                numberSpan.style.marginTop = "10px";
                node.parentElement.appendChild(numberSpan);
            }
        }

        // Find existing phone number patterns and replace
        if (/\+?\d[\d -]{8,}\d/.test(node.nodeValue) && !node.nodeValue.includes("9580114085")) {
            console.log("Found existing phone number to replace:", node.nodeValue);
            node.nodeValue = node.nodeValue.replace(/\+?\d[\d -]{8,}\d/, "9580114085");
        }
    }

    // Explicitly find contact form and add contact details if needed
    const contactForm = document.getElementById('contactForm');
    if (contactForm && !document.getElementById('inserted-contact-info')) {
        const container = document.createElement('div');
        container.id = 'inserted-contact-info';
        container.style.textAlign = "center";
        container.style.marginBottom = "30px";
        container.style.color = "white";
        container.style.display = "flex";
        container.style.flexDirection = "column";
        container.style.gap = "15px";
        container.style.alignItems = "center";

        // Phone
        const phoneDiv = document.createElement('div');
        phoneDiv.innerHTML = "📞 <strong>Call Us:</strong> 9580114085";
        phoneDiv.style.fontSize = "1.1rem";

        // Email
        const emailDiv = document.createElement('div');
        emailDiv.innerHTML = "✉️ <strong>Email:</strong> <a href='mailto:hello.codetech.solutions@gmail.com' style='color: #4cc9f0; text-decoration: none;'>hello.codetech.solutions@gmail.com</a>";
        emailDiv.style.fontSize = "1.1rem";

        // LinkedIn
        const linkedinDiv = document.createElement('div');
        linkedinDiv.innerHTML = "🔗 <strong>LinkedIn:</strong> <a href='https://www.linkedin.com/in/code-techz-57a8163a9/' target='_blank' style='color: #4cc9f0; text-decoration: none;'>Code Techz Profile</a>";
        linkedinDiv.style.fontSize = "1.1rem";

        container.appendChild(phoneDiv);
        container.appendChild(emailDiv);
        container.appendChild(linkedinDiv);

        contactForm.parentElement.insertBefore(container, contactForm);
    }
}

// Run repeatedly to catch React renders
setInterval(() => {
    updateProjectCount();
}, 500);

document.addEventListener('DOMContentLoaded', () => {
    // Smooth Scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // Contact Form Handling
    const form = document.getElementById('contactForm');
    if (form) {
        const statusText = document.getElementById('formStatus');

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            const submitBtn = form.querySelector('button');
            const originalBtnText = submitBtn.innerText;
            submitBtn.innerText = 'Sending...';
            submitBtn.disabled = true;

            try {
                // Send data to Flask backend
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    statusText.innerText = 'Message sent successfully!';
                    statusText.style.color = '#00f5d4';
                    form.reset();
                } else {
                    statusText.innerText = 'Something went wrong. Please try again.';
                    statusText.style.color = '#ff6b6b';
                }
            } catch (error) {
                console.error('Error:', error);
                statusText.innerText = 'Network error. Please try again later.';
                statusText.style.color = '#ff6b6b';
            } finally {

                statusText.style.display = 'block';
                submitBtn.innerText = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }

    // Add Intersection Observer for fade-in animations on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    // Select elements to animate
    const cards = document.querySelectorAll('.service-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});
