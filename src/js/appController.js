/**
 * @license
 * Copyright (c) 2014, 2025, Oracle and/or its affiliates.
 * Licensed under The Universal Permissive License (UPL), Version 1.0
 * as shown at https://oss.oracle.com/licenses/upl/
 * @ignore
 */
/*
 * Your application specific code will go here
 */
define([
  'knockout',
  'ojs/ojcontext',
  'ojs/ojmodule-element-utils',
  'ojs/ojknockouttemplateutils',
  'ojs/ojcorerouter',
  'ojs/ojmodulerouter-adapter',
  'ojs/ojknockoutrouteradapter',
  'ojs/ojurlparamadapter',
  'ojs/ojresponsiveutils',
  'ojs/ojresponsiveknockoututils',
  'ojs/ojarraydataprovider',
  'ojs/ojdrawerpopup',
  'ojs/ojmodule-element',
  'ojs/ojknockout'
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
    let self = this; // ✅ use self consistently

    self.KnockoutTemplateUtils = KnockoutTemplateUtils;

    // Accessibility announcements
    self.manner = ko.observable('polite');
    self.message = ko.observable();

    const announcementHandler = (event) => {
      self.message(event.detail.message);
      self.manner(event.detail.manner);
    };

    document
      .getElementById('globalBody')
      .addEventListener('announce', announcementHandler, false);

    // Media queries for responsive layouts
    const smQuery = ResponsiveUtils.getFrameworkQuery(
      ResponsiveUtils.FRAMEWORK_QUERY_KEY.SM_ONLY
    );
    self.smScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(smQuery);

    const mdQuery = ResponsiveUtils.getFrameworkQuery(
      ResponsiveUtils.FRAMEWORK_QUERY_KEY.MD_UP
    );
    self.mdScreen = ResponsiveKnockoutUtils.createMediaQueryObservable(mdQuery);

    // ✅ Navigation sets for roles
    const adminNavData = [
      { path: '', redirect: 'login' },
      { path: 'login', detail: { label: 'Login', iconClass: 'oj-ux-ico-lock' } },
      { path: 'stocks', detail: { label: 'Stocks', iconClass: 'oj-ux-ico-bar-chart' } },
      { path: 'transactions', detail: { label: 'Transactions', iconClass: 'oj-ux-ico-transaction-types' } },
      { path: 'customers', detail: { label: 'Customers', iconClass: 'oj-ux-ico-contact-group' } },
      { path: 'about', detail: { label: 'About', iconClass: 'oj-ux-ico-information-s' } }
    ];

    const customerNavData = [
      { path: '', redirect: 'login' },
      { path: 'login', detail: { label: 'Login', iconClass: 'oj-ux-ico-lock' } },
      { path: 'stocks', detail: { label: 'Stocks', iconClass: 'oj-ux-ico-bar-chart' } },
      { path: 'transactions', detail: { label: 'Transactions', iconClass: 'oj-ux-ico-transaction-types' } },
      { path: 'about', detail: { label: 'About', iconClass: 'oj-ux-ico-information-s' } }
    ];

    // Observable for role
    self.userRole = ko.observable('guest'); // default before login

    // Router setup (start with adminNavData so login works)
    let router = new CoreRouter(adminNavData, {
      urlAdapter: new UrlParamAdapter()
    });
    router.sync();

    self.moduleAdapter = new ModuleRouterAdapter(router, {
      animationCallback: function () {
        return 'fade';
      },
      viewModelParameters: {
        parent: self 
      }
    });

    self.selection = new KnockoutRouterAdapter(router);

    self.navDataProvider = ko.observable(
      new ArrayDataProvider(adminNavData.slice(1), { keyAttributes: 'path' })
    );

    self.updateNavForRole = (role) => {
      let newNavData = role == 'Admin' ? adminNavData : customerNavData;

      // Reset router with new navData
      router.reset(newNavData, { urlAdapter: new UrlParamAdapter() });

      // Update navDataProvider
      self.navDataProvider(
        new ArrayDataProvider(newNavData.slice(1), { keyAttributes: 'path' })
      );
    };

    // Example: after login → set role
    self.loginSuccess = (role) => {
      self.userRole(role); // set "admin" or "customer"
      self.updateNavForRole(role);

      // ✅ Optional: redirect to stocks after login
      router.go({ path: 'stocks' });
    };

    // Drawer
    self.sideDrawerOn = ko.observable(false);

    self.mdScreen.subscribe(() => {
      self.sideDrawerOn(false);
    });

    self.toggleDrawer = () => {
      self.sideDrawerOn(!self.sideDrawerOn());
    };

    // Header
    self.appName = ko.observable('Stocks Manager');
    self.userLogin = ko.observable('');

    // Footer
    self.footerLinks = [
      { name: 'About Oracle', linkId: 'aboutOracle', linkTarget: 'http://www.oracle.com/us/corporate/index.html#menu-about' },
      { name: 'Contact Us', id: 'contactUs', linkTarget: 'http://www.oracle.com/us/corporate/contact/index.html' },
      { name: 'Legal Notices', id: 'legalNotices', linkTarget: 'http://www.oracle.com/us/legal/index.html' },
      { name: 'Terms Of Use', id: 'termsOfUse', linkTarget: 'http://www.oracle.com/us/legal/terms/index.html' },
      { name: 'Your Privacy Rights', id: 'yourPrivacyRights', linkTarget: 'http://www.oracle.com/us/legal/privacy/index.html' }
    ];
  }

  // release the application bootstrap busy state
  Context.getPageContext().getBusyContext().applicationBootstrapComplete();

  return new ControllerViewModel();
});
