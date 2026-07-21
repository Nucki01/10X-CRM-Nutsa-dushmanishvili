/* Clients page */

let clients = [];

// Starts the Clients page after the HTML is ready
document.addEventListener(
    "DOMContentLoaded",
    initializeClientsPage
);

// Loads the client collection for the current browser
async function initializeClientsPage() {
    const searchInput =
    document.getElementById("clientSearch");

    searchInput.addEventListener(
        "input",
    handleClientSearch
);

    if (hasStoredClients()) {
    clients = getClients();
    renderClients(clients);
    return;
}

    try {
        const apiUsers = await fetchClientUsers();

        clients = convertUsersToClients(apiUsers);

        saveClients(clients);
        renderClients(clients);
    } catch (error) {
        console.error(error);
    }
}

// Formats a number as US dollar currency
function formatDealValue(value) {
    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0
        }
    ).format(value);
}

// Creates initials such as "Emily Johnson" -> "EJ"
function getClientInitials(name) {
    return name
        .split(" ")
        .filter(function (part) {
            return part !== "";
        })
        .slice(0, 2)
        .map(function (part) {
            return part.charAt(0).toUpperCase();
        })
        .join("");
}

// Creates one client card
function createClientCard(client) {
    const card = document.createElement("article");
    card.className = "client-card";
    card.dataset.id = client.id;

    const avatar = document.createElement("div");
    avatar.className = "avatar client-avatar";
    avatar.textContent = getClientInitials(client.name);

    const name = document.createElement("h2");
    name.className = "client-name";
    name.textContent = client.name;

    const company = document.createElement("p");
    company.className = "client-company";
    company.textContent =
        client.company || "No company";

    const email = document.createElement("a");
    email.className = "client-email";
    email.href = "mailto:" + client.email;
    email.textContent = client.email;

    const status = document.createElement("span");
    status.className =
        "badge badge-" + client.status.toLowerCase();
    status.textContent = client.status;

    const dealValue = document.createElement("strong");
    dealValue.className = "client-deal-value";
    dealValue.textContent =
        formatDealValue(client.dealValue);

    card.append(
        avatar,
        name,
        company,
        email,
        status,
        dealValue
    );

    return card;
}

// Displays a supplied client array
function renderClients(clientList) {
    const container =
        document.getElementById("clientsContainer");

    container.replaceChildren();

    if (clientList.length === 0) {
    const emptyState =
        document.createElement("div");

    emptyState.className = "clients-state";

    const title =
        document.createElement("h2");

    title.textContent = "No clients found.";

    const message =
        document.createElement("p");

    message.textContent =
        "Try changing your search or filter.";

    emptyState.append(title, message);
    container.appendChild(emptyState);

    return;
}

    clientList.forEach(function (client) {
        const card = createClientCard(client);

        container.appendChild(card);
    });
}

// Returns clients matching the current search text
function getSearchedClients() {
    const searchInput =
        document.getElementById("clientSearch");

    const searchText =
        searchInput.value.trim().toLowerCase();

    if (searchText === "") {
        return clients;
    }

    return clients.filter(function (client) {
        const searchableValues = [
            client.name,
            client.email,
            client.phone,
            client.company
        ];

        return searchableValues.some(function (value) {
            return String(value)
                .toLowerCase()
                .includes(searchText);
        });
    });
}

// Updates the cards whenever the search value changes
function handleClientSearch() {
    const matchingClients = getSearchedClients();

    renderClients(matchingClients);
}