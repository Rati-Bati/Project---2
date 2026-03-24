const cart         = document.querySelector("#cartContainer");

const totalPriceEl = document.querySelector("#totalPrice");

const logout       = document.querySelector("#logout");

const token        = localStorage.getItem("token");
 
if (!token) {

  Swal.fire({

    icon: "warning",

    title: "Not authorized",

    text: "Please sign in first",

    confirmButtonText: "Go to Login"

  }).then(() => {

    window.location.href = "../Templates/login.html";

  });

}
 
logout.addEventListener("click", () => {

  localStorage.removeItem("token");

  window.location.href = "../Templates/login.html";

});
 
fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll", {

  headers: { "Authorization": `Bearer ${token}` }

})

  .then(resp => resp.json())

  .then(data => displayCartProducts(data))

  .catch(err => console.error("Failed to load cart:", err));
 
function calcTotal(arr) {

  const total = arr.reduce((sum, el) => sum + Number(el.price), 0);

  totalPriceEl.textContent = `$${total.toFixed(2)}`;

}
 
function displayCartProducts(arr) {

  cart.innerHTML = "";
 
  if (!arr || arr.length === 0) {

    cart.innerHTML = `<div class="cart-empty">Your cart is empty.</div>`;

    totalPriceEl.textContent = "$0.00";

    return;

  }
 
  calcTotal(arr);
 
  arr.forEach(element => {

    const row = document.createElement("div");

    row.classList.add("cart-row");
 
    row.innerHTML = `
<div class="cart-row-product">
<img src="${element.product.image}" alt="${element.product.name}" />
<span>${element.product.name}</span>
</div>
<div class="cart-row-qty">
<button class="qty-btn minus-btn">−</button>
<span class="qty-num">${element.quantity}</span>
<button class="qty-btn plus-btn">+</button>
</div>
<div class="cart-row-price">$${Number(element.product.price).toFixed(2)}</div>
<div class="cart-row-total">

        $${Number(element.price).toFixed(2)}
<br/>
<button class="delete-btn">Delete</button>
</div>

    `;
 
    row.querySelector(".plus-btn").addEventListener("click", () => {

      fetch("https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket", {

        method: "PUT",

        headers: {

          "Content-Type": "application/json",

          "Authorization": `Bearer ${token}`

        },

        body: JSON.stringify({

          productId: element.product.id,

          quantity:  element.quantity + 1,

          price:     element.price + element.product.price

        })

      })

        .then(resp => resp.text())

        .then(() => window.location.reload())

        .catch(err => console.error("Update failed:", err));

    });
 
    row.querySelector(".minus-btn").addEventListener("click", () => {

      if (element.quantity === 1) {

        fetch(`https://restaurant.stepprojects.ge/api/Baskets/DeleteProduct/${element.product.id}`, {

          method: "DELETE",

          headers: { "Authorization": `Bearer ${token}` }

        })

          .then(resp => resp.text())

          .then(() => window.location.reload())

          .catch(err => console.error("Delete failed:", err));

      } else {

        fetch("https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket", {

          method: "PUT",

          headers: {

            "Content-Type": "application/json",

            "Authorization": `Bearer ${token}`

          },

          body: JSON.stringify({

            productId: element.product.id,

            quantity:  element.quantity - 1,

            price:     element.price - element.product.price

          })

        })

          .then(resp => resp.text())

          .then(() => window.location.reload())

          .catch(err => console.error("Update failed:", err));

      }

    });
 
    row.querySelector(".delete-btn").addEventListener("click", () => {

      fetch(`https://restaurant.stepprojects.ge/api/Baskets/DeleteProduct/${element.product.id}`, {

        method: "DELETE",

        headers: { "Authorization": `Bearer ${token}` }

      })

        .then(resp => resp.text())

        .then(() => window.location.reload())

        .catch(err => console.error("Delete failed:", err));

    });
 
    cart.appendChild(row);

  });

}
 
fetch(`https://restaurant.stepprojects.ge/api/Products/GetFiltered?vegeterian=${veganChk.checked}&nuts=${nuts}`)
 
 