(function () {
  var navToggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  var leadForm = document.querySelector("#leadForm");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  if (leadForm) {
    var typeInput = leadForm.querySelector('input[name="customerType"]');
    var sourceInput = leadForm.querySelector('input[name="source"]');
    var tabs = leadForm.querySelectorAll(".form-tabs button");
    var enterpriseOnly = leadForm.querySelectorAll(".enterprise-only");
    var personalLabel = leadForm.querySelector(".personal-label");
    var regionLabel = leadForm.querySelector(".region-label");
    var message = leadForm.querySelector(".form-message");

    var params = new URLSearchParams(window.location.search);
    sourceInput.value = params.get("utm_source") || params.get("source") || document.referrer || "direct";

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var type = tab.dataset.type;
        tabs.forEach(function (item) {
          item.classList.toggle("active", item === tab);
        });
        typeInput.value = type;
        enterpriseOnly.forEach(function (item) {
          item.classList.toggle("hidden", type !== "enterprise");
        });
        personalLabel.textContent = type === "enterprise" ? "员工人数/主要需求" : "当前学历";
        regionLabel.textContent = type === "enterprise" ? "企业行业/所在地区" : "所在地区/当前行业";
      });
    });

    document.querySelectorAll('a[href^="#"], a[href^="tel:"]').forEach(function (link) {
      link.addEventListener("click", function () {
        var label = link.textContent.trim();
        window.sessionStorage.setItem("lastConsultClick", label);
      });
    });

    leadForm.addEventListener("submit", function (event) {
      event.preventDefault();
      message.className = "form-message";
      message.textContent = "";

      var requiredFields = leadForm.querySelectorAll("[required]");
      var missing = Array.prototype.some.call(requiredFields, function (field) {
        return !field.value.trim();
      });

      if (missing) {
        message.classList.add("error");
        message.textContent = "请先填写称呼、联系方式和想咨询的项目。";
        return;
      }

      var formData = new FormData(leadForm);
      var lead = {};
      formData.forEach(function (value, key) {
        lead[key] = value;
      });
      lead.createdAt = new Date().toISOString();
      lead.lastConsultClick = window.sessionStorage.getItem("lastConsultClick") || "";
      window.localStorage.setItem("chenbin_latest_lead", JSON.stringify(lead));

      message.classList.add("success");
      message.textContent = "已记录咨询信息。正式上线后这里会接入飞书、腾讯文档或企业微信机器人。";
      leadForm.reset();
      typeInput.value = "personal";
      sourceInput.value = params.get("utm_source") || params.get("source") || document.referrer || "direct";
      tabs.forEach(function (item, index) {
        item.classList.toggle("active", index === 0);
      });
      enterpriseOnly.forEach(function (item) {
        item.classList.add("hidden");
      });
      personalLabel.textContent = "当前学历";
      regionLabel.textContent = "所在地区/当前行业";
    });
  }
})();
