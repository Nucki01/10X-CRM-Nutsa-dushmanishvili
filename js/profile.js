/* Profile page implementation (PRD P5) */

document.addEventListener("DOMContentLoaded", initializeProfilePage);

// Initializes all profile page components
function initializeProfilePage() {
    const user = getCurrentUser();

    if (!user) {
        return;
    }

    renderProfileInfo(user);
    initializeProfileForm(user);
    initializePasswordForm();
    initializeResetDataButton();
    setupLiveValidationClearing();
}

// Generates up to two uppercase initials from a user's full name
function getUserInitials(name) {
    if (!name || typeof name !== "string") {
        return "U";
    }

    const initials = name
        .trim()
        .split(/\s+/)
        .filter(function (part) {
            return part.length > 0;
        })
        .slice(0, 2)
        .map(function (part) {
            return part.charAt(0).toUpperCase();
        })
        .join("");

    return initials || "U";
}

// Displays user details in the profile overview card
function renderProfileInfo(user) {
    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileCompany = document.getElementById("profileCompany");
    const profileAvatar = document.getElementById("profileAvatar");
    const memberSince = document.getElementById("memberSince");

    if (profileName) {
        profileName.textContent = user.fullName;
    }

    if (profileEmail) {
        profileEmail.textContent = user.email;
    }

    if (profileCompany) {
        profileCompany.textContent = user.company ? user.company : "No company";
    }

    if (profileAvatar) {
        profileAvatar.textContent = getUserInitials(user.fullName);
    }

    if (memberSince) {
        const registrationDate = user.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : new Date().toLocaleDateString();

        memberSince.textContent = "Member since " + registrationDate;
    }
}

// Fills in initial values and binds submission event for Edit Profile form
function initializeProfileForm(user) {
    const fullNameInput = document.getElementById("profileFullName");
    const companyInput = document.getElementById("profileCompanyInput");
    const profileForm = document.getElementById("profileForm");

    if (fullNameInput) {
        fullNameInput.value = user.fullName || "";
    }

    if (companyInput) {
        companyInput.value = user.company || "";
    }

    if (profileForm) {
        profileForm.addEventListener("submit", handleProfileSubmit);
    }
}

// Binds submission event for Change Password form
function initializePasswordForm() {
    const passwordForm = document.getElementById("passwordForm");

    if (passwordForm) {
        passwordForm.addEventListener("submit", handlePasswordSubmit);
    }
}

// Binds click event for Reset CRM Data button
function initializeResetDataButton() {
    const resetButton = document.getElementById("resetDataButton");

    if (resetButton) {
        resetButton.addEventListener("click", handleResetDataClick);
    }
}

// Clears error message and red border for a given input element
function clearFieldError(input, errorElementId) {
    if (input) {
        input.classList.remove("input-error");
    }

    const errorElement = document.getElementById(errorElementId);
    if (errorElement) {
        errorElement.textContent = "";
    }
}

// Displays an error message and adds error border to an input element
function showFieldError(input, errorElementId, message) {
    if (input) {
        input.classList.add("input-error");
    }

    const errorElement = document.getElementById(errorElementId);
    if (errorElement) {
        errorElement.textContent = message;
    }
}

// Automatically clears input errors when the user starts typing
function setupLiveValidationClearing() {
    const profileFullName = document.getElementById("profileFullName");
    if (profileFullName) {
        profileFullName.addEventListener("input", function () {
            clearFieldError(profileFullName, "profileFullNameError");
        });
    }

    const currentPassword = document.getElementById("currentPassword");
    if (currentPassword) {
        currentPassword.addEventListener("input", function () {
            clearFieldError(currentPassword, "currentPasswordError");
        });
    }

    const newPassword = document.getElementById("newPassword");
    if (newPassword) {
        newPassword.addEventListener("input", function () {
            clearFieldError(newPassword, "newPasswordError");
        });
    }

    const confirmNewPassword = document.getElementById("confirmNewPassword");
    if (confirmNewPassword) {
        confirmNewPassword.addEventListener("input", function () {
            clearFieldError(confirmNewPassword, "confirmNewPasswordError");
        });
    }
}

// Displays a toast notification that fades away after 3 seconds
function showProfileToast(message, type) {
    const toastContainer = document.getElementById("toastContainer");

    if (!toastContainer) {
        return;
    }

    const toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.textContent = message;
    toast.setAttribute("role", "status");

    toastContainer.appendChild(toast);

    setTimeout(function () {
        toast.remove();
    }, 3000);
}

// Handles updating profile information (Full Name and Company)
function handleProfileSubmit(event) {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) {
        return;
    }

    const fullNameInput = document.getElementById("profileFullName");
    const companyInput = document.getElementById("profileCompanyInput");

    const fullName = fullNameInput ? fullNameInput.value.trim() : "";
    const company = companyInput ? companyInput.value.trim() : "";

    clearFieldError(fullNameInput, "profileFullNameError");

    // Validation according to PRD P5.2
    if (fullName.length < 3) {
        showFieldError(
            fullNameInput,
            "profileFullNameError",
            "Full name must be at least 3 characters"
        );
        return;
    }

    const users = getUsers();
    const userIndex = users.findIndex(function (item) {
        return item.id === user.id;
    });

    if (userIndex === -1) {
        showProfileToast("User not found in storage.", "error");
        return;
    }

    // Update user object in crm_users
    users[userIndex] = {
        ...users[userIndex],
        fullName: fullName,
        company: company
    };

    saveUsers(users);

    // Update UI elements in-place
    renderProfileInfo(users[userIndex]);

    showProfileToast("Profile updated ✓", "success");
}

// Validates password complexity: at least 8 characters, 1 letter, and 1 number
function isValidPassword(password) {
    const hasEnoughCharacters = password.length >= 8;
    const hasLetter = /[A-Za-z]/.test(password);
    const hasNumber = /\d/.test(password);

    return hasEnoughCharacters && hasLetter && hasNumber;
}

// Handles changing the user's password
function handlePasswordSubmit(event) {
    event.preventDefault();

    const user = getCurrentUser();
    if (!user) {
        return;
    }

    const currentPasswordInput = document.getElementById("currentPassword");
    const newPasswordInput = document.getElementById("newPassword");
    const confirmNewPasswordInput = document.getElementById("confirmNewPassword");

    clearFieldError(currentPasswordInput, "currentPasswordError");
    clearFieldError(newPasswordInput, "newPasswordError");
    clearFieldError(confirmNewPasswordInput, "confirmNewPasswordError");

    const currentPassword = currentPasswordInput ? currentPasswordInput.value : "";
    const newPassword = newPasswordInput ? newPasswordInput.value : "";
    const confirmNewPassword = confirmNewPasswordInput ? confirmNewPasswordInput.value : "";

    let formIsValid = true;

    // 1. Current Password validation
    if (currentPassword !== user.password) {
        showFieldError(
            currentPasswordInput,
            "currentPasswordError",
            "Current password is incorrect"
        );
        formIsValid = false;
    }

    // 2. New Password validation
    if (!isValidPassword(newPassword)) {
        showFieldError(
            newPasswordInput,
            "newPasswordError",
            "Password must be at least 8 characters and contain a letter and a number"
        );
        formIsValid = false;
    } else if (newPassword === currentPassword) {
        showFieldError(
            newPasswordInput,
            "newPasswordError",
            "New password must be different from the current one"
        );
        formIsValid = false;
    }

    // 3. Confirm New Password validation
    if (confirmNewPassword !== newPassword) {
        showFieldError(
            confirmNewPasswordInput,
            "confirmNewPasswordError",
            "Passwords do not match"
        );
        formIsValid = false;
    }

    if (!formIsValid) {
        return;
    }

    // Update password in crm_users
    const users = getUsers();
    const userIndex = users.findIndex(function (item) {
        return item.id === user.id;
    });

    if (userIndex === -1) {
        showProfileToast("User not found in storage.", "error");
        return;
    }

    users[userIndex].password = newPassword;
    saveUsers(users);

    // Reset password form fields
    const passwordForm = document.getElementById("passwordForm");
    if (passwordForm) {
        passwordForm.reset();
    }

    showProfileToast("Password changed ✓", "success");
}

// Handles resetting client data back to DummyJSON API default
async function handleResetDataClick() {
    const confirmation = confirm(
        "Are you sure you want to reset all CRM client data? This will reload the default clients from the API."
    );

    if (!confirmation) {
        return;
    }

    const resetButton = document.getElementById("resetDataButton");
    const originalText = resetButton ? resetButton.textContent : "Reset CRM Data";

    try {
        if (resetButton) {
            resetButton.disabled = true;
            resetButton.textContent = "Resetting data...";
        }

        // Remove existing clients from localStorage
        removeClients();

        // Reload fresh clients from DummyJSON API and save to localStorage
        await loadClients();

        showProfileToast("CRM data reset successfully ✓", "success");
    } catch (error) {
        console.error("Could not reset CRM data:", error);
        showProfileToast(
            "Could not load clients. Check your connection and try again.",
            "error"
        );
    } finally {
        if (resetButton) {
            resetButton.disabled = false;
            resetButton.textContent = originalText;
        }
    }
}