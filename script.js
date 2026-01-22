const { createApp } = Vue;

const STORAGE_KEYS = {
  products: "mgshop_products",
  cart: "mgshop_cart"
};

const DEFAULT_PRODUCTS = [
  {
    id: "mg-tee-neon",
    name: "Футболка Neon Core",
    description: "Неоновый принт Mars Games и мягкий хлопок 240 г/м².",
    price: 2990,
    category: "Футболки",
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
    ]
  },
  {
    id: "mg-backpack-echo",
    name: "Рюкзак Echo Nova",
    description: "Геймерский рюкзак с защитой техники и подсветкой MG.",
    price: 5490,
    category: "Рюкзаки",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80"
    ]
  },
  {
    id: "mg-keychain-astro",
    name: "Брелок Astro",
    description: "Металлический брелок с гравировкой Mars Games.",
    price: 890,
    category: "Аксессуары",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80"
    ]
  },
  {
    id: "mg-hoodie-sidera",
    name: "Худи Sidera",
    description: "Утеплённое худи с серебристым логотипом MG.",
    price: 4990,
    category: "Коллекционные",
    image:
      "https://images.unsplash.com/photo-1523381294911-8d3cead13475?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80"
    ]
  }
];

const app = createApp({
  data() {
    return {
      products: [],
      cart: [],
      selectedProduct: null,
      selectedOptions: {
        size: "M",
        color: "Чёрный"
      },
      adminForm: {
        id: "",
        name: "",
        description: "",
        price: 0,
        category: "Футболки",
        image: ""
      },
      generatorPrompt: "",
      generatorResult: "",
      generatorReference: "",
      selectedTryOnId: "",
      tryOnImage: null,
      checkout: {
        name: "",
        email: "",
        address: ""
      },
      orderStatus: ""
    };
  },
  computed: {
    popularItems() {
      return this.products.slice(0, 3);
    },
    cartTotal() {
      return this.cart.reduce((sum, item) => sum + item.price, 0);
    }
  },
  mounted() {
    this.products = this.loadProducts();
    this.cart = this.loadCart();
    if (this.products.length) {
      this.selectedTryOnId = this.products[0].id;
    }
  },
  methods: {
    formatPrice(value) {
      return new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0
      }).format(value);
    },
    scrollToSection(sectionId) {
      const section = document.getElementById(sectionId);
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    },
    loadProducts() {
      const stored = localStorage.getItem(STORAGE_KEYS.products);
      if (stored) {
        return JSON.parse(stored);
      }
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(DEFAULT_PRODUCTS));
      return DEFAULT_PRODUCTS;
    },
    saveProducts() {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(this.products));
    },
    resetProducts() {
      this.products = [...DEFAULT_PRODUCTS];
      this.saveProducts();
      this.clearForm();
    },
    saveProduct() {
      if (this.adminForm.id) {
        const index = this.products.findIndex((item) => item.id === this.adminForm.id);
        if (index !== -1) {
          this.products[index] = { ...this.products[index], ...this.adminForm };
        }
      } else {
        const newItem = {
          ...this.adminForm,
          id: `mg-${Date.now()}`,
          gallery: [this.adminForm.image, this.adminForm.image, this.adminForm.image]
        };
        this.products.unshift(newItem);
      }
      this.saveProducts();
      this.clearForm();
    },
    editProduct(item) {
      this.adminForm = { ...item };
    },
    deleteProduct(id) {
      this.products = this.products.filter((item) => item.id !== id);
      this.saveProducts();
      if (this.selectedProduct && this.selectedProduct.id === id) {
        this.selectedProduct = null;
      }
    },
    clearForm() {
      this.adminForm = {
        id: "",
        name: "",
        description: "",
        price: 0,
        category: "Футболки",
        image: ""
      };
    },
    openProduct(item) {
      this.selectedProduct = item;
      this.scrollToSection("product");
    },
    addToCart(item) {
      const selectedOptions = `Размер: ${this.selectedOptions.size}, Цвет: ${this.selectedOptions.color}`;
      this.cart.push({ ...item, selectedOptions });
      this.persistCart();
    },
    buyNow(item) {
      this.addToCart(item);
      this.scrollToSection("cart");
    },
    removeFromCart(index) {
      this.cart.splice(index, 1);
      this.persistCart();
    },
    persistCart() {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(this.cart));
    },
    loadCart() {
      const stored = localStorage.getItem(STORAGE_KEYS.cart);
      return stored ? JSON.parse(stored) : [];
    },
    submitOrder() {
      this.orderStatus = "Спасибо! Заказ принят, мы свяжемся с вами в ближайшее время.";
      this.cart = [];
      this.persistCart();
    },
    handleTryOnUpload(event) {
      const file = event.target.files[0];
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          this.tryOnImage = image;
          this.renderTryOn();
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    },
    selectTryOn(item) {
      this.selectedTryOnId = item.id;
      this.scrollToSection("tryon");
    },
    renderTryOn() {
      const canvas = this.$refs.tryOnCanvas;
      if (!canvas) {
        return;
      }
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!this.tryOnImage) {
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#c4c7d0";
        ctx.font = "16px Inter";
        ctx.fillText("Загрузите фото", 120, 260);
        return;
      }
      const aspect = this.tryOnImage.width / this.tryOnImage.height;
      const drawHeight = canvas.height;
      const drawWidth = drawHeight * aspect;
      ctx.drawImage(
        this.tryOnImage,
        (canvas.width - drawWidth) / 2,
        0,
        drawWidth,
        drawHeight
      );
      const product = this.products.find((item) => item.id === this.selectedTryOnId);
      if (product) {
        const overlay = new Image();
        overlay.onload = () => {
          const overlayWidth = canvas.width * 0.7;
          const overlayHeight = overlayWidth * (overlay.height / overlay.width);
          ctx.globalAlpha = 0.85;
          ctx.drawImage(
            overlay,
            (canvas.width - overlayWidth) / 2,
            canvas.height * 0.35,
            overlayWidth,
            overlayHeight
          );
          ctx.globalAlpha = 1;
        };
        overlay.src = product.image;
      }
    },
    handleReferenceUpload(event) {
      const file = event.target.files[0];
      if (!file) {
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        this.generatorReference = reader.result;
      };
      reader.readAsDataURL(file);
    },
    async generateImage() {
      this.generatorResult = "";
      // TODO: отправьте запрос на backend, который вызывает OpenAI Image API.
      // Пример: await fetch('/api/generate-image', { method: 'POST', body: JSON.stringify({ prompt }) })
      if (this.generatorReference) {
        this.generatorResult = this.generatorReference;
        return;
      }
      const placeholder = "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=800&q=80";
      this.generatorResult = placeholder;
    },
    addGeneratedToCart() {
      if (!this.generatorResult) {
        return;
      }
      const generatedItem = {
        id: `mg-generated-${Date.now()}`,
        name: "Индивидуальный принт MG",
        description: "Уникальный дизайн, созданный в генераторе принтов.",
        price: 1990,
        image: this.generatorResult,
        selectedOptions: "Размер: M, Цвет: Чёрный"
      };
      this.cart.push(generatedItem);
      this.persistCart();
    }
  }
});

app.mount("#app");
