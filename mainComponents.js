(function (global) {
  function FormRenderer(mountPoint, options = {}) {
    const { title, description, fields = [], cta, footer } = options;
    const formValues = {};
    const container = document.createElement("div");
    container.className = "form-screen";

    // Helper
    const createEl = (tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text) el.innerText = text;
      return el;
    };

    // Title + description
    if (title) container.appendChild(createEl("h2", "form-title", title));
    if (description) container.appendChild(createEl("p", "form-description", description));

    // Fields
    fields.forEach(field => {
      const wrapper = createEl("div", "form-field");
      if (field.label) {
        const label = createEl("label", "", field.label + (field.required ? "*" : ""));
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
          inputEl.oninput = e => (formValues[field.id] = e.target.value);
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
          inputEl.onchange = e => (formValues[field.id] = e.target.value);
          break;

        case "radio":
          inputEl = createEl("div", "radio-group");
          field.options.forEach(opt => {
            const btn = createEl("button", "radio-btn", opt.label);
            btn.type = "button";
            if (opt.value === field.defaultValue) btn.classList.add("selected");
            btn.onclick = () => {
              [...inputEl.querySelectorAll(".radio-btn")].forEach(b => b.classList.remove("selected"));
              btn.classList.add("selected");
              formValues[field.id] = opt.value;
            };
            inputEl.appendChild(btn);
          });
          break;
      }

      wrapper.appendChild(inputEl);
      container.appendChild(wrapper);
    });

    // CTA
    if (cta) {
      const btn = createEl("button", "form-cta", cta.label);
      btn.onclick = () => {
        if (typeof cta.action === "function") cta.action(formValues);
      };
      container.appendChild(btn);
    }

    // Footer
    if (footer?.text) {
      const footerEl = createEl("div", "form-footer", footer.text);
      container.appendChild(footerEl);
    }

    mountPoint.innerHTML = "";
    mountPoint.appendChild(container);

    // Expose methods
    return {
      getValues: () => ({ ...formValues }),
      reset: () => {
        [...container.querySelectorAll("input, select")].forEach(el => (el.value = ""));
        Object.keys(formValues).forEach(k => delete formValues[k]);
      }
    };
  }

  global.FormRenderer = FormRenderer;
})(window);
