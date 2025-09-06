define(['../accUtils', 'knockout', 'ojs/ojarraydataprovider', 'jquery'],
  function (accUtils, ko, ArrayDataProvider, $) {
    function CustomerViewModel() {
      var self = this;
      /* --- Observables and DataProviders --- */
      self.customerList = ko.observableArray([]);
      self.customerDataProvider = new ArrayDataProvider(self.customerList, { keyAttributes: 'id' });
      self.isLoading = ko.observable(false);
      self.errorMessage = ko.observable('');

      /* --- Add Customer Modal --- */
      self.showAddModal = ko.observable(false);
      self.addForm = {
        id: ko.observable(''),
        firstName: ko.observable(''),
        lastName: ko.observable(''),
        email: ko.observable(''),
        city: ko.observable(''),
        phone: ko.observable('')
      };

      /* --- Update Customer Modal --- */
      self.showUpdateModal = ko.observable(false);
      self.editForm = {
        id: ko.observable(''),
        firstName: ko.observable(''),
        lastName: ko.observable(''),
        email: ko.observable(''),
        city: ko.observable(''),
        phone: ko.observable('')
      };

      /* --- Delete Confirmation Modal --- */
      self.showDeleteConfirm = ko.observable(false);
      self.deletingCustomer = ko.observable(null);

      /* --- Button Handlers --- */
      // Add Customer
      self.addCustomers = function () {
        self.clearAddForm();
        self.showAddModal(true);
      };
      self.closeAddCustomerModal = function () {
        self.showAddModal(false);
      };
      self.clearAddForm = function () {
        self.addForm.id('');
        self.addForm.firstName('');
        self.addForm.lastName('');
        self.addForm.email('');
        self.addForm.city('');
        self.addForm.phone('');
      };
      self.submitAddCustomer = function (_, event) {
        if (event && event.preventDefault) event.preventDefault();
        var id = self.addForm.id().trim();
        var firstName = self.addForm.firstName().trim();
        var lastName = self.addForm.lastName().trim();
        var email = self.addForm.email().trim();
        var city = self.addForm.city().trim() || 'No city';
        var phone = self.addForm.phone().trim() || 'No phone';
        if (!id || !firstName || !lastName || !email) {
          alert('ID, First Name, Last Name, and Email are required!');
          return;
        }
        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
          alert("Please enter a valid email address!");
          return;
        }
        // Prepare customer object for table
        const newCustomer = {
          custId: id,
          firstName: firstName,
          lastName: lastName,
          phoneNumber: phone,
          city: city,
          emailId: email
        };
        $.ajax({
          url: 'http://localhost:8182/customers',
          method: 'POST',
          contentType: 'application/json',
          data: JSON.stringify({
            custId: Number(newCustomer.custId),
            firstName: newCustomer.firstName,
            lastName: newCustomer.lastName,
            phoneNumber: Number(newCustomer.phoneNumber),
            city: newCustomer.city,
            emailId: newCustomer.emailId
          }),
          success: function (response) {
            alert("Customer added successfully");
            self.showAddModal(false);
            self.listCustomers();
          },
          error: function (xhr) {
            console.error(xhr.responseText);
            alert('Failed to add customer. Please check your backend.');
          }
        });
      };

      // Start Update Customer
  // When opening the Update modal, you must also fill editForm.id with the customer ID.
// Add these observables and functions inside your CustomerViewModel

// --- Edit (Update) Modal Observables ---
self.showUpdateModal = ko.observable(false);
self.editForm = {
  id: ko.observable(''),
  firstName: ko.observable(''),
  lastName: ko.observable(''),
  email: ko.observable(''),
  city: ko.observable(''),
  phone: ko.observable('')
};

// --- Open Update Modal for Selected Customer ---
self.updateCustomer = function (customer) {
  self.editForm.id(customer.id);  // (Assumes customer.id is the unique key/custId)
  self.editForm.firstName(customer.first_name);
  self.editForm.lastName(customer.last_name);
  self.editForm.email(customer.email);
  self.editForm.city(customer.city);
  self.editForm.phone(customer.phone);
  self.showUpdateModal(true);
};

// --- Cancel Edit ---
self.cancelEdit = function () {
  self.showUpdateModal(false);
};

// --- Save Customer Update ---
self.saveCustomerUpdate = function () {
  self.isLoading(true);

  // Safe string conversions
  var phoneValue = self.editForm.phone();
  phoneValue = (phoneValue !== undefined && phoneValue !== null) ? String(phoneValue).trim() : '';

  var updatedCustomerData = {
    custId: Number(self.editForm.id()),
    firstName: self.editForm.firstName() ? String(self.editForm.firstName()).trim() : '',
    lastName: self.editForm.lastName() ? String(self.editForm.lastName()).trim() : '',
    phoneNumber: phoneValue ? Number(phoneValue) : null,
    city: self.editForm.city() ? String(self.editForm.city()).trim() : '',
    emailId: self.editForm.email() ? String(self.editForm.email()).trim() : ''
  };

  // Validation
  if (!updatedCustomerData.firstName || !updatedCustomerData.lastName || !updatedCustomerData.emailId) {
    alert('First Name, Last Name, and Email are required!');
    self.isLoading(false);
    return;
  }
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(updatedCustomerData.emailId)) {
    alert("Please enter a valid email address!");
    self.isLoading(false);
    return;
  }

  // AJAX PUT request for update (put custId in URL and payload)
  $.ajax({
    url: `http://localhost:8182/customers/${updatedCustomerData.custId}`,
    method: 'PUT',
    contentType: 'application/json',
    data: JSON.stringify(updatedCustomerData),
    success: function (response) {
      // Update customer info in local array
      var idx = self.customerList().findIndex(c => String(c.id) === String(updatedCustomerData.custId));
      if (idx > -1) {
        self.customerList()[idx].first_name = updatedCustomerData.firstName;
        self.customerList()[idx].last_name = updatedCustomerData.lastName;
        self.customerList()[idx].email = updatedCustomerData.emailId;
        self.customerList()[idx].city = updatedCustomerData.city;
        self.customerList()[idx].phone = phoneValue;
        self.customerList.valueHasMutated();
      }
      alert("Customer updated successfully!");
      self.showUpdateModal(false);
      self.listCustomers();
    },
    error: function (xhr, status, error) {
      alert('Failed to update customer.');
    },
    complete: function () {
      self.isLoading(false);
    }
  });
};
      // Start Delete Confirmation
      self.deleteCustomer = function (customer) {
        self.deletingCustomer(customer);
        self.showDeleteConfirm(true);
      };
      self.cancelDelete = function () {
        self.showDeleteConfirm(false);
        self.deletingCustomer(null);
      };
      self.confirmDeleteCustomer = function () {
        var customer = self.deletingCustomer();
        if (!customer) return;
        self.isLoading(true);
        $.ajax({
          url: `http://localhost:8182/customers/${customer.id}`,
          method: 'DELETE',
          timeout: 10000,
          success: function (response) {
            self.customerList.remove(customer);
            alert(`Customer ${customer.first_name} ${customer.last_name} has been deleted!`);
          },
          error: function (xhr, status, error) {
            let errorMsg = 'Failed to delete customer. ';
            if (xhr.status === 404) {
              errorMsg += 'Customer not found on server. Removing locally.';
              self.customerList.remove(customer);
            } else if (xhr.status === 0) {
              errorMsg += 'Cannot connect to server.';
            } else {
              errorMsg += `Server error: ${xhr.status}`;
            }
            alert(errorMsg);
          },
          complete: function () {
            self.isLoading(false);
            self.showDeleteConfirm(false);
            self.deletingCustomer(null);
          }
        });
      };

      /* --- Bulk Delete (Delete All)--- */
      self.deleteCustomers = function () {
        if (self.customerList().length === 0) {
          alert("No customers to delete.");
          return;
        }
        if (confirm("Are you sure you want to delete ALL customers?")) {
          self.isLoading(true);
          $.ajax({
            url: 'http://localhost:8182/customers',
            method: 'DELETE',
            timeout: 15000,
            success: function () {
              self.customerList([]);
              alert("All customers deleted!");
            },
            error: function (xhr) {
              alert("Failed to delete all customers.");
            },
            complete: function () {
              self.isLoading(false);
            }
          });
        }
      };

      // --- List Customers ---
      self.listCustomers = function () {
        self.isLoading(true);
        self.errorMessage('');
        $.ajax({
          url: 'http://localhost:8182/customers',
          method: 'GET',
          timeout: 10000,
          success: function (response) {
            let customers = [];
            if (response && response.users && Array.isArray(response.users)) {
              customers = response.users;
            } else if (response && response.customers && Array.isArray(response.customers)) {
              customers = response.customers;
            } else if (response && response.data && Array.isArray(response.data)) {
              customers = response.data;
            } else if (Array.isArray(response)) {
              customers = response;
            } else {
              self.errorMessage('Unexpected data format received from server');
              return;
            }
            // Uniform field mapping
            const formattedCustomers = customers.map(customer => {
              return {
                id: (customer.id || customer.custId || '').toString(),
                first_name: customer.firstName || customer.first_name || customer.fullName || 'Unknown',
                last_name: customer.lastName || customer.last_name || '',
                email: customer.email || customer.emailId || 'No email',
                city: customer.city || 'No city',
                phone: customer.phone || customer.phoneNumber || customer.mobile || 'No phone'
              };
            });
            self.customerList(formattedCustomers);
            if (formattedCustomers.length === 0) {
              self.errorMessage('No customers found in the database');
            }
          },
          error: function (xhr, status, error) {
            let errorMsg = 'Failed to load customers. ';
            if (xhr.status === 0) errorMsg += 'Cannot connect to server.';
            else if (xhr.status === 404) errorMsg += 'Endpoint not found.';
            else if (xhr.status === 500) errorMsg += 'Internal server error.';
            else errorMsg += `Server returned status: ${xhr.status}`;
            self.errorMessage(errorMsg);
          },
          complete: function () {
            self.isLoading(false);
          }
        });
      };

      self.clearError = function () { self.errorMessage(''); };

      /* --- OracleJET Lifecycle Hooks --- */
      this.connected = () => {
        accUtils.announce('Customers page loaded.', 'assertive');
        document.title = "Customers";
      };
      this.disconnected = () => { };
      this.transitionCompleted = () => { };
    }
    return CustomerViewModel;
  }
);