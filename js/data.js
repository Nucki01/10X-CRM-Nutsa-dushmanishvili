/* DummyJSON client data functions */

const CLIENTS_API_URL =
    "https://dummyjson.com/users";

// Requests the initial client users from DummyJSON
async function fetchClientUsers() {
    const response = await fetch(
        CLIENTS_API_URL + "?limit=30"
    );

    if (!response.ok) {
        throw new Error(
            "Could not load clients. Check your connection and try again."
        );
    }

    const data = await response.json();

    return data.users;
}