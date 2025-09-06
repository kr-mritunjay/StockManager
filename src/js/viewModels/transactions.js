define([
  '../accUtils',
  'knockout',
  'ojs/ojarraydataprovider',
  'jquery',
  'ojs/ojknockout'
], function (accUtils, ko, ArrayDataProvider, $) {
  function TransactionViewModel() {
    var self = this;

    self.transactionList = ko.observableArray([]);
    self.transactionDataProvider = new ArrayDataProvider(self.transactionList, { keyAttributes: 'id' });
    self.isLoading = ko.observable(false);
    self.errorMessage = ko.observable('');

    // Add Modal
    self.showAddModal = ko.observable(false);
    self.addForm = {
      customerId: ko.observable(''),
      stockId: ko.observable(''),
      txnPrice: ko.observable(''),
      txnType: ko.observable('BUY'),
      qty: ko.observable(''),
      txnDate: ko.observable('')
    };

    // Update Modal
    self.showUpdateModal = ko.observable(false);
    self.editForm = {
      id: ko.observable(''),
      customerId: ko.observable(''),
      stockId: ko.observable(''),
      txnPrice: ko.observable(''),
      txnType: ko.observable('BUY'),
      qty: ko.observable(''),
      txnDate: ko.observable('')
    };

    // Delete Modal
    self.showDeleteConfirm = ko.observable(false);
    self.deletingTxn = ko.observable(null);

    // Add
    self.addTransaction = function () {
      self.clearAddForm();
      self.showAddModal(true);
    };
    self.closeAddTxnModal = function () {
      self.showAddModal(false);
    };
    self.clearAddForm = function () {
      self.addForm.customerId('');
      self.addForm.stockId('');
      self.addForm.txnPrice('');
      self.addForm.txnType('BUY');
      self.addForm.qty('');
      self.addForm.txnDate('');
    };
    self.submitAddTransaction = function (_, event) {
      if (event && event.preventDefault) event.preventDefault();
      if (!self.addForm.customerId() || !self.addForm.stockId() || !self.addForm.qty() || !self.addForm.txnPrice()) {
        alert('All fields required');
        return;
      }
      $.ajax({
        url: 'http://localhost:8182/transactions',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
          customer: { custId: Number(self.addForm.customerId()) },
          stock: { stockId: Number(self.addForm.stockId()) },
          txnPrice: Number(self.addForm.txnPrice()),
          txnType: self.addForm.txnType(),
          qty: Number(self.addForm.qty()),
          txnDate: self.addForm.txnDate()
        }),
        success: function () {
          alert("Transaction added");
          self.showAddModal(false);
          self.listTransactions();
        },
        error: function () { alert("Failed to add transaction."); }
      });
    };

    // Update
    self.updateTransaction = function (txn) {
      self.editForm.id(txn.id);
      self.editForm.customerId(txn.customerId);
      self.editForm.stockId(txn.stockId);
      self.editForm.txnPrice(txn.price);
      self.editForm.txnType(txn.type);
      self.editForm.qty(txn.qty);
      self.editForm.txnDate(txn.date);
      self.showUpdateModal(true);
    };
    self.cancelEdit = function () { self.showUpdateModal(false); };
    self.saveTransactionUpdate = function () {
      self.isLoading(true);
      $.ajax({
        url: `http://localhost:8182/transactions/${self.editForm.id()}`,
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify({
          txnId: Number(self.editForm.id()),
          customer: { custId: Number(self.editForm.customerId()) },
          stock: { stockId: Number(self.editForm.stockId()) },
          txnPrice: Number(self.editForm.txnPrice()),
          txnType: self.editForm.txnType(),
          qty: Number(self.editForm.qty()),
          txnDate: self.editForm.txnDate()
        }),
        success: function () {
          alert("Transaction updated");
          self.showUpdateModal(false);
          self.listTransactions();
        },
        error: function () { alert("Failed to update transaction."); },
        complete: function () { self.isLoading(false); }
      });
    };

    // Delete
    self.deleteTransaction = function (txn) {
      self.deletingTxn(txn);
      self.showDeleteConfirm(true);
    };
    self.cancelDelete = function () {
      self.showDeleteConfirm(false);
      self.deletingTxn(null);
    };
    self.confirmDeleteTransaction = function () {
      var txn = self.deletingTxn();
      $.ajax({
        url: `http://localhost:8182/transactions/${txn.id}`,
        method: 'DELETE',
        success: function () {
          self.transactionList.remove(txn);
        },
        complete: function () {
          self.showDeleteConfirm(false);
        }
      });
    };

    // List Transactions
    self.listTransactions = function () {
      self.isLoading(true);
      $.ajax({
        url: 'http://localhost:8182/transactions',
        method: 'GET',
        success: function (response) {
          let txs = [];
          if (response && Array.isArray(response.transactions)) {
            txs = response.transactions;
          } else if (response && Array.isArray(response.data)) {
            txs = response.data;
          } else if (Array.isArray(response)) {
            txs = response;
          }
          const mapped = txs.map(function (txn) {
            return {
              id: String(txn.txnId),
              customer: txn.customer ? (txn.customer.firstName + ' ' + txn.customer.lastName) : '',
              customerId: txn.customer ? txn.customer.custId : '',
              stock: txn.stock ? txn.stock.stockName : '',
              stockId: txn.stock ? txn.stock.stockId : '',
              price: txn.txnPrice,
              type: txn.txnType,
              qty: txn.qty,
              date: txn.txnDate
            };
          });
          self.transactionList(mapped);
        },
        error: function () {
          self.transactionList([]);
        },
        complete: function () {
          self.isLoading(false);
        }
      });
    };

    self.clearError = function () { self.errorMessage(''); };
    this.connected = () => {
      accUtils.announce('Transactions page loaded.', 'assertive');
      document.title = "Transactions";
    };
    this.disconnected = () => {};
    this.transitionCompleted = () => {};
  }
  return TransactionViewModel;
});