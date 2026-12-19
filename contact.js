const form = document.getElementById("contact-form");
const message = document.getElementById("form-message");

form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    if (submit.disabled) return;
    submit.disabled = true;
    message.style.color = "";
    message.textContent = "Sending…";

    const formData = new FormData(form);

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: formData,
            headers: {
                "Accept": "application/json"
            }
        });

        if (response.ok) {
            message.textContent = "Form submitted successfully!";
            message.style.color = "green";

            form.reset();
        } else {
            message.textContent = "Something went wrong. Please try again.";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Something went wrong. Please try again.";
        message.style.color = "red";
    } finally {
        submit.disabled = false;
    }
});
