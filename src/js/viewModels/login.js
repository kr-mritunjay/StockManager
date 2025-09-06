define(['knockout', 'jquery'], function (ko, $) {
  function LoginViewModel() {
    var self = this;
    self.username = ko.observable('');
    self.password = ko.observable('');
    self.role = ko.observable('Admin');      // "Admin" or "Customer"
    self.loginMessage = ko.observable('');

    // Users DB: Adjust role string (match dropdown value)
    self.users = [
      { username: 'Mritunjay', password: 'Password123', role: 'Admin' },
      { username: 'user1', password: 'user123', role: 'Customer' },
      { username: 'manager', password: 'manager123', role: 'Admin' }
    ];

    self.login = function () {
      self.loginMessage('');
      var foundUser = self.users.find(function (u) {
        return u.username === self.username()
            && u.password === self.password()
            && u.role === self.role();
      });
      if (foundUser) {
        self.loginMessage("Login successful! Role: " + foundUser.role);

        // Store role & dummy JWT, to match AppController behavior
        sessionStorage.setItem('role', foundUser.role.toUpperCase()); // ADMIN or CUSTOMER
        sessionStorage.setItem('jwt', 'dummy-jwt-value');
        sessionStorage.setItem('username', foundUser.username);

        // Redirect based on role
        if (foundUser.role === 'Admin') {
          window.location.href = "?ojr=customers";
        } else if (foundUser.role === 'Customer') {
          window.location.href = "?ojr=stocks";
        }

      } else {
        self.loginMessage("Login failed: Wrong username, password, or role");
      }
    };
  }
  return LoginViewModel;
});