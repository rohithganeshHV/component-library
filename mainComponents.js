class FormRenderer {
  constructor(config, mountPoint) {
    this.config = config;
    this.mountPoint = mountPoint;
    this.formValues = {};
  }

  render() {
    const container = document.createElement("div");
    container.className = "form-screen";

    // Logo (optional)
    if (this.config.logo?.src && this.config.logo?.position === "top") {
      const logo = document.createElement("img");
      logo.src = this.config.logo.src;
      logo.className = "form-logo";
      container.appendChild(logo);
    }

    // Title
    if (this.config.title) {
      const title = document.createElement("h2");
      title.className = "form-title";
      title.innerText = this.config.title;
      container.appendChild(title);
    }

    // Description
    if (this.config.description) {
      const desc = document.createElement("p");
      desc.className = "form-description";
      desc.innerText = this.config.description;
      container.appendChild(desc);
    }

    // Fields
    this.config.fields.forEach(field => {
      const wrapper = document.createElement("div");
      wrapper.className = "form-field";

      // Label
      if (field.label) {
        const label = document.createElement("label");
        label.innerText = field.label + (field.required ? "*" : "");
        wrapper.appendChild(label);
      }

      let inputEl;

      switch (field.type) {
        case "text":
        case "number":
        case "date":
          inputEl = document.createElement("input");
          inputEl.type = field.type;
          inputEl.placeholder = field.placeholder || "";
          if (field.defaultValue) inputEl.value = field.defaultValue;
          break;

        case "dropdown":
          inputEl = document.createElement("select");
          field.options.forEach(opt => {
            const option = document.createElement("option");
            option.value = opt.value;
            option.innerText = opt.label;
            if (opt.value === field.defaultValue) option.selected = true;
            inputEl.appendChild(option);
          });
          break;

        case "radio":
          inputEl = document.createElement("div");
          inputEl.className = "radio-group";
          field.options.forEach(opt => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.innerText = opt.label;
            btn.className = "radio-btn";
            if (opt.value === field.defaultValue) btn.classList.add("selected");

            btn.onclick = () => {
              [...inputEl.querySelectorAll(".radio-btn")].forEach(b =>
                b.classList.remove("selected")
              );
              btn.classList.add("selected");
              this.formValues[field.id] = opt.value;
            };
            inputEl.appendChild(btn);
          });
          break;

        default:
          inputEl = document.createElement("input");
          inputEl.type = "text";
      }

      if (field.type !== "radio") {
        inputEl.oninput = e => {
          this.formValues[field.id] = e.target.value;
        };
      }

      wrapper.appendChild(inputEl);

      // Validation error placeholder
      if (field.validation) {
        const error = document.createElement("div");
        error.className = "error-message";
        error.style.display = "none";
        error.innerText = field.validation.errorMessage;
        wrapper.appendChild(error);
      }

      container.appendChild(wrapper);
    });

    // CTA
    if (this.config.cta) {
      const btn = document.createElement("button");
      btn.className = "form-cta";
      btn.innerText = this.config.cta.label;
      btn.onclick = () => this.handleSubmit();
      container.appendChild(btn);
    }

    // Footer
    if (this.config.footer?.text) {
      const footer = document.createElement("div");
      footer.className = "form-footer";
      footer.innerHTML = this.config.footer.logo
        ? `<img src="${this.config.footer.logo}" alt=""> ${this.config.footer.text}`
        : this.config.footer.text;
      container.appendChild(footer);
    }

    this.mountPoint.innerHTML = "";
    this.mountPoint.appendChild(container);
  }

  handleSubmit() {
    let isValid = true;
    this.config.fields.forEach(field => {
      if (field.required && !this.formValues[field.id]) {
        this.showError(field.id, field.validation?.errorMessage || "Required");
        isValid = false;
      } else if (
        field.validation?.pattern &&
        !new RegExp(field.validation.pattern).test(this.formValues[field.id] || "")
      ) {
        this.showError(field.id, field.validation.errorMessage);
        isValid = false;
      } else {
        this.hideError(field.id);
      }
    });

    if (isValid) {
      if (typeof this.config.cta.action === "function") {
        this.config.cta.action(this.formValues);
      }
    }
  }

  showError(fieldId, msg) {
    const fieldEl = [...this.mountPoint.querySelectorAll(".form-field")]
      .find(f => f.querySelector(`[name="${fieldId}"]`) || f.querySelector("select"));
    if (fieldEl) {
      const error = fieldEl.querySelector(".error-message");
      if (error) {
        error.innerText = msg;
        error.style.display = "block";
      }
    }
  }

  hideError(fieldId) {
    const fieldEl = [...this.mountPoint.querySelectorAll(".form-field")]
      .find(f => f.querySelector(`[name="${fieldId}"]`) || f.querySelector("select"));
    if (fieldEl) {
      const error = fieldEl.querySelector(".error-message");
      if (error) error.style.display = "none";
    }
  }
}
