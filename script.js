const WHATSAPP_NUMBER = "";
// Add your real number with country code, without + or spaces.
// Example format: 2547XXXXXXXX

const products = [
    {
        name: "Potatoes",
        description: "Quality potatoes sourced from the highlands.",
        price: "Price on request",
        image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600"
    },
    {
        name: "Cabbages",
        description: "Fresh, carefully selected cabbages.",
        price: "Price on request",
        image: "https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?w=600"
    },
    {
        name: "Carrots",
        description: "Fresh carrots for homes and businesses.",
        price: "Price on request",
        image: "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=600"
    },
    {
        name: "Green Peas (Minji)",
        description: "Fresh green peas, carefully sourced.",
        price: "Price on request",
        image: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=600"
    }
];

const grid = document.getElementById("product-grid");

products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <div class="product-info">
            <h3>${product.name}</h3>
            <p>${product.description}</p>
            <div class="price">${product.price}</div>
            <a class="order-btn" href="${getWhatsAppLink(product.name)}">
                Enquire about this product →
            </a>
        </div>
    `;

    grid.appendChild(card);
});

function getWhatsAppLink(productName) {
    const message = encodeURIComponent(
        `Hello Mavuno Highlands, I would like to enquire about ${productName}.`
    );

    if (!/^254\d{9}$/.test(WHATSAPP_NUMBER)) {
        return "https://wa.me/?text=" + message;
    }

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

document.getElementById("whatsapp-link").href =
    getWhatsAppLink("your produce catalogue");

document.getElementById("year").textContent =
    new Date().getFullYear();
