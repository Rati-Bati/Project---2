const main         = document.querySelector("#main");
const btns         = document.querySelector("#btns");
const veganChk     = document.getElementById("vegan");
const nutsChk      = document.getElementById("nuts");
const spicyRange   = document.getElementById("spicy");
const label        = document.getElementById("label");
const filterToggle = document.getElementById("filterToggle");
const filterPanel  = document.getElementById("filterPanel");
const logout       = document.querySelector("#logout");
 
const token = localStorage.getItem("token");
 
if (!token) {
  Swal.fire({
    icon: "warning",
    title: "Not authorized",
    text: "Please sign in first",
    confirmButtonText: "Go to Login"
  }).then(() => {
    window.location.href = "./Templates/login.html";
  });
}
 
logout.addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "./Templates/login.html";
});
 
filterToggle.addEventListener("click", () => {
  filterPanel.classList.toggle("open");
});
 
window.addEventListener("scroll", () => {
  const header = document.querySelector(".site-header");
  if (window.scrollY > 10) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
});
 
function getProducts(arr) {
  if (!arr || arr.length === 0) {
    main.innerHTML = "<h3>No products found</h3>";
    return;
  }
 
  main.innerHTML = arr.map(el => {
    const nutsIcon = el.nuts       ? "red" : "white";
    const vegIcon  = el.vegetarian ? "red" : "white";
    return `
<div class="product-card">
<img src="${el.image}" alt="${el.name}" />
<div class="product-card-body">
<h2>${el.name}</h2>
<p class="product-meta">Spiciness: ${el.spiciness ?? 0}</p>
<div class="product-tags">
<span><span class="tag-dot ${nutsIcon}"></span>Nuts</span>
<span><span class="tag-dot ${vegIcon}"></span>Vegetarian</span>
</div>
<div class="product-card-footer">
<span class="product-price">$ ${Number(el.price).toFixed(1)}</span>
<button class="addBtn" data-id="${el.id}" data-price="${el.price}">Add to cart</button>
</div>
</div>
</div>
    `;
  }).join("");
 
  document.querySelectorAll(".addBtn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn));
  });
}
 
function addToCart(btn) {
  const productId = Number(btn.getAttribute("data-id"));
  const price     = Number(btn.getAttribute("data-price"));
 
  fetch("https://restaurant.stepprojects.ge/api/Baskets/GetAll", {
    headers: { "Authorization": `Bearer ${token}` }
  })
    .then(r => r.json())
    .then(cartItems => {
      const existing = cartItems.find(item => item.product.id === productId);
 
      if (existing) {
        return fetch("https://restaurant.stepprojects.ge/api/Baskets/UpdateBasket", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: productId,
            quantity:  existing.quantity + 1,
            price:     existing.price + price
          })
        });
      } else {
        return fetch("https://restaurant.stepprojects.ge/api/Baskets/AddToBasket", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({
            productId: productId,
            quantity:  1,
            price:     price
          })
        });
      }
    })
    .then(resp => {
      if (!resp.ok) throw new Error(`Status: ${resp.status}`);
      return resp.text();
    })
    .then(() => {
      btn.textContent       = "Added ✓";
      btn.style.background  = "#cc0000";
      btn.style.color       = "#fff";
      btn.style.borderColor = "#cc0000";
      setTimeout(() => {
        btn.textContent       = "Add to cart";
        btn.style.background  = "";
        btn.style.color       = "";
        btn.style.borderColor = "";
      }, 1500);
    })
    .catch(err => {
      console.error("Add to cart failed:", err);
      btn.textContent = "Failed ✗";
      setTimeout(() => { btn.textContent = "Add to cart"; }, 1500);
    });
}
 
function getCats(arr) {
  arr.forEach(el => {
    const btn = document.createElement("button");
    btn.textContent = el.name;
    btn.addEventListener("click", () => filterByCats(el.id, btn));
    btns.appendChild(btn);
  });
}
 
function setActive(btn) {
  btns.querySelectorAll("button").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}
 
function filterByCats(id, btn) {
  if (btn) setActive(btn);
 
  if (id === "all") {
    fetch("https://restaurant.stepprojects.ge/api/Products/GetAll")
      .then(r => r.json())
      .then(getProducts)
      .catch(err => console.log(err));
  } else {
    fetch(`https://restaurant.stepprojects.ge/api/Categories/GetCategory/${id}`)
      .then(r => r.json())
      .then(data => getProducts(data.products))
      .catch(err => console.log(err));
  }
}
 
function applyFilters() {
  fetch(`https://restaurant.stepprojects.ge/api/Products/GetFiltered?vegeterian=${veganChk.checked}&nuts=${nutsChk.checked}&spiciness=${spicyRange.value}`)
    .then(r => {
      if (!r.ok) throw new Error("Filter fetch failed");
      return r.json();
    })
    .then(getProducts)
    .catch(err => {
      console.log(err);
      main.innerHTML = "<h3>Filter failed</h3>";
    });
}
 
spicyRange.addEventListener("input", () => {
  label.textContent = `Spiciness: ${spicyRange.value}`;
});
 
document.getElementById("resetBtn").addEventListener("click", () => {
  veganChk.checked  = false;
  nutsChk.checked   = false;
  spicyRange.value  = 0;
  label.textContent = "Spiciness: Not Chosen";
  filterByCats("all", document.getElementById("all"));
});
 
document.getElementById("applyBtn").addEventListener("click", applyFilters);
 
document.getElementById("all").addEventListener("click", function () {
  filterByCats("all", this);
});
 
fetch("https://restaurant.stepprojects.ge/api/Categories/GetAll")
  .then(r => r.json())
  .then(getCats)
  .catch(err => console.log(err));
 
document.getElementById("all").classList.add("active");
 
fetch("https://restaurant.stepprojects.ge/api/Products/GetAll")
  .then(r => r.json())
  .then(getProducts)
  .catch(err => console.log(err));