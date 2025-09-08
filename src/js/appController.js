define([
  "knockout",
  "ojs/ojcontext",
  "ojs/ojmodule-element-utils",
  "ojs/ojknockouttemplateutils",
  "ojs/ojcorerouter",
  "ojs/ojmodulerouter-adapter",
  "ojs/ojknockoutrouteradapter",
  "ojs/ojurlparamadapter",
  "ojs/ojresponsiveutils",
  "ojs/ojresponsiveknockoututils",
  "ojs/ojarraydataprovider",
  "ojs/ojdrawerpopup",
  "ojs/ojmodule-element",
  "ojs/ojknockout",
  "ojs/ojselectsingle"
], function (
  ko,
  Context,
  moduleUtils,
  KnockoutTemplateUtils,
  CoreRouter,
  ModuleRouterAdapter,
  KnockoutRouterAdapter,
  UrlParamAdapter,
  ResponsiveUtils,
  ResponsiveKnockoutUtils,
  ArrayDataProvider
) {
  function ControllerViewModel() {
    var self = this;
    self.KnockoutTemplateUtils = KnockoutTemplateUtils;
    // Accessibility announcements
    self.manner = ko.observable("polite");
    self.message = ko.observable();
    var announcementHandler = function (event) {
      self.message(event.detail.message);
      self.manner(event.detail.manner);
    };
    document
      .getElementById("globalBody")
      .addEventListener("announce", announcementHandler, false);

    // Responsive
    var smQuery = ResponsiveUtils.getFrameworkQuery(ResponsiveUtils.FRAMEWORK_QUERY_KEY.SM_ONLY);
    self.smScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(smQuery);
    var mdQuery = ResponsiveUtils.getFrameworkQuery(ResponsiveUtils.FRAMEWORK_QUERY_KEY.MD_UP);
    self.mdScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(mdQuery);

    // Navigation sets for roles
    var adminNavData = [
      { path: "", redirect: "stocks" },
      { path: "stocks", detail: { label: "Stocks", iconClass: "oj-ux-ico-bar-chart" } },
      { path: "transactions", detail: { label: "Transactions", iconClass: "oj-ux-ico-transaction-types" } },
      { path: "customers", detail: { label: "Customers", iconClass: "oj-ux-ico-contact-group" } },
      { path: "about", detail: { label: "About", iconClass: "oj-ux-ico-information-s" } }
    ];
    var customerNavData = [
      { path: "", redirect: "stocks" },
      { path: "stocks", detail: { label: "Stocks", iconClass: "oj-ux-ico-bar-chart" } },
      { path: "transactions", detail: { label: "Transactions", iconClass: "oj-ux-ico-transaction-types" } },
      { path: "about", detail: { label: "About", iconClass: "oj-ux-ico-information-s" } }
    ];

    // Role dropdown setup
    self.roleOptions = [
      { value: "Admin", label: "Admin" },
      { value: "Customer", label: "Customer" }
    ];
    self.roleDataProvider = new ArrayDataProvider(self.roleOptions, { keyAttributes: "value" });
    self.selectedRole = ko.observable("Admin"); // default to Admin

    // Router
    var router = new CoreRouter(adminNavData, { urlAdapter: new UrlParamAdapter() });
    self.router = router;
    router.sync();
    self.moduleAdapter = new ModuleRouterAdapter(router, {
      animationCallback: function () {
        return "fade";
      },
      viewModelParameters: {
        parent: self
      }
    });
    self.selection = new KnockoutRouterAdapter(router);

    // Setup navDataProvider (omit redirect route)
    self.navDataProvider = ko.observable(
      new ArrayDataProvider(adminNavData.slice(1), { keyAttributes: "path" })
    );
    self.updateNavForRole = function (role) {
      var newNavData = role === "Admin" ? adminNavData : customerNavData;
      self.navDataProvider(
        new ArrayDataProvider(newNavData.slice(1), { keyAttributes: "path" })
      );
      // If route not valid for new role, navigate to stocks
      var currentPath = router.stateId();
      var validPaths = newNavData.slice(1).map(function (item) { return item.path; });
      if (!validPaths.includes(currentPath)) {
        router.go({ path: "stocks" });
      }
    };

    // Subscribe to role changes to update navigation
    self.selectedRole.subscribe(function (newRole) {
      if (newRole) {
        self.updateNavForRole(newRole);
      }
    });

    // Handle oj-select-single change event and required localStorage logic
    self.onRoleChanged = function (event) {
      var selectedRole = event.detail.value;
      if (selectedRole) {
        // Logic for storing in localStorage
        if (selectedRole === "Admin") {
          localStorage.setItem("userRole", JSON.stringify({ role: "Admin", id: 0 }));
          self.selectedRole("Admin"); // Ensure observable stays in sync
          // location.reload();

        } else if (selectedRole === "Customer") {
          var customerId = window.prompt("Please enter your customer ID:");
          if (customerId !== null && customerId.trim() !== "") {
            localStorage.setItem("userRole", JSON.stringify({ role: "Customer", id: customerId }));
            // location.reload();
            self.selectedRole("Customer");

          } else {
            // Cancel or blank input will revert selection back to "Admin"
            self.selectedRole("Admin");
          }
        }
      }
    };

    // Drawer toggle logic
    self.sideDrawerOn = ko.observable(false);
    self.mdScreen.subscribe(function () {
      self.sideDrawerOn(false);
    });
    self.toggleDrawer = function () {
      self.sideDrawerOn(!self.sideDrawerOn());
    };

    // Header
    self.appName = ko.observable("Stocks Manager");
    self.userLogin = ko.observable("");

    // Footer (id should be linkId for binding consistency)
    self.footerLinks = [
      { name: "About Oracle", linkId: "aboutOracle", linkTarget: "http://www.oracle.com/us/corporate/index.html#menu-about" },
      { name: "Contact Us", linkId: "contactUs", linkTarget: "http://www.oracle.com/us/corporate/contact/index.html" },
      { name: "Legal Notices", linkId: "legalNotices", linkTarget: "http://www.oracle.com/us/legal/index.html" },
      { name: "Terms Of Use", linkId: "termsOfUse", linkTarget: "http://www.oracle.com/us/legal/terms/index.html" },
      { name: "Your Privacy Rights", linkId: "yourPrivacyRights", linkTarget: "http://www.oracle.com/us/legal/privacy/index.html" }
    ];
  }

  Context.getPageContext().getBusyContext().applicationBootstrapComplete();
  return new ControllerViewModel();
});