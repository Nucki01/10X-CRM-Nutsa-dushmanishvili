/* Clients page */

let clients = [];

// Starts the Clients page after the HTML is ready
document.addEventListener(
    "DOMContentLoaded",
    initializeClientsPage
);

// Loads the client collection for the current browser
async function initializeClientsPage() {
    if (hasStoredClients()) {
        clients = getClients();
        return;
    }

    try {
        const apiUsers = await fetchClientUsers();

        clients = convertUsersToClients(apiUsers);

        saveClients(clients);
    } catch (error) {
        console.error(error);
    }
}