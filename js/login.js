/* Login page */

// Removes previous login errors
function clearLoginErrors() {
    const errorElements = document.querySelectorAll(
        "#loginForm .form-error"
    );

    const inputElements = document.querySelectorAll(
        "#loginForm input"
    );

    errorElements.forEach(function (errorElement) {
        errorElement.textContent = "";
    });

    inputElements.forEach(function (inputElement) {
        inputElement.classList.remove("input-error");
    });
}

// Displays an error underneath a login field
function showLoginError(input, errorId, message) {
    input.classList.add("input-error");
    document.getElementById(errorId).textContent = message;
}

// Checks whether the required login fields contain values
function validateLoginForm(emailInput, passwordInput) {
    let formIsValid = true;

    if (emailInput.value.trim() === "") {
        showLoginError(
            emailInput,
            "loginEmailError",
            "Email is required"
        );

        formIsValid = false;
    }

    if (passwordInput.value === "") {
        showLoginError(
            passwordInput,
            "loginPasswordError",
            "Password is required"
        );

        formIsValid = false;
    }

    return formIsValid;
}