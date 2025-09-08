define([
  '../accUtils',
  'knockout',
  'ojs/ojarraydataprovider',
  'jquery',
  'ojs/ojknockout',
  'ojs/ojchart'
],
function (accUtils, ko, ArrayDataProvider, $) {
  function StockViewModel() {
    var self = this;

    // Detect user role from localStorage
    self.userRoleId = ko.observable(0);
    self.setUserRoleId = function () {
      var userRole;
      try {
        userRole = JSON.parse(localStorage.getItem("userRole"));
        if (userRole && typeof userRole.id !== "undefined" && !isNaN(userRole.id)) {
          self.userRoleId(Number(userRole.id));
        } else {
          self.userRoleId(0);
        }
      } catch (e) {
        self.userRoleId(0);
      }
    };
    self.setUserRoleId();

    self.stockList = ko.observableArray([]);
    self.stockDataProvider = new ArrayDataProvider(self.stockList, { keyAttributes: 'id' });
    self.isLoading = ko.observable(false);
    self.errorMessage = ko.observable('');

    // Chart data
    self.chartSeries = ko.computed(function () {
      return [
        {
          name: "Price",
          items: self.stockList().map(function(stock){
            return parseFloat(stock.price) || 0;
          })
        },
        {
          name: "Listing Price",
          items: self.stockList().map(function(stock){
            return parseFloat(stock.listingPrice) || 0;
          })
        }
      ];
    });
    self.chartGroups = ko.computed(function() {
      return self.stockList().map(function(stock){
        return stock.name;
      });
    });

    // Buy Stock action
    self.buyStock = function(stock) {
      alert("You chose to buy stock: " + stock.name + " (ID: " + stock.id + ")");
      // Implement your purchase logic here
    };

    // Add Modal
    self.showAddModal = ko.observable(false);
    self.addForm = {
      id: ko.observable(''),
      name: ko.observable(''),
      price: ko.observable(''),
      volume: ko.observable(''),
      listingPrice: ko.observable(''),
      listedDate: ko.observable(''),
      listedExchange: ko.observable('')
    };
    // Update Modal
    self.showUpdateModal = ko.observable(false);
    self.editForm = {
      id: ko.observable(''),
      name: ko.observable(''),
      price: ko.observable(''),
      volume: ko.observable(''),
      listingPrice: ko.observable(''),
      listedDate: ko.observable(''),
      listedExchange: ko.observable('')
    };
    // Delete Modal
    self.showDeleteConfirm = ko.observable(false);
    self.deletingStock = ko.observable(null);

    // Add
    self.addStock = function () {
      self.clearAddForm();
      self.showAddModal(true);
    };
    self.closeAddStockModal = function () {
      self.showAddModal(false);
    };
    self.clearAddForm = function () {
      self.addForm.id('');
      self.addForm.name('');
      self.addForm.price('');
      self.addForm.volume('');
      self.addForm.listingPrice('');
      self.addForm.listedDate('');
      self.addForm.listedExchange('');
    };
    self.submitAddStock = function (_, event) {
      if (event && event.preventDefault) event.preventDefault();
      var id = self.addForm.id().trim();
      var name = self.addForm.name().trim();
      var price = self.addForm.price().trim();
      var volume = self.addForm.volume().trim();
      var listingPrice = self.addForm.listingPrice().trim();
      var listedDate = self.addForm.listedDate().trim();
      var listedExchange = self.addForm.listedExchange().trim();
      if (!id || !name || !price || !volume) {
        alert('ID, Name, Price, and Volume are required!');
        return;
      }
      var newStock = {
        stockId: id,
        stockName: name,
        stockPrice: price,
        stockVolume: volume,
        listingPrice: listingPrice,
        listedDate: listedDate,
        listedExchange: listedExchange
      };
      $.ajax({
        url: 'http://localhost:8182/stocks',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
          stockId: Number(newStock.stockId),
          stockName: newStock.stockName,
          stockPrice: Number(newStock.stockPrice),
          stockVolume: Number(newStock.stockVolume),
          listingPrice: Number(newStock.listingPrice),
          listedDate: newStock.listedDate,
          listedExchange: newStock.listedExchange
        }),
        success: function () {
          alert("Stock added successfully");
          self.showAddModal(false);
          self.listStocks();
        },
        error: function () {
          alert('Failed to add stock. Please check backend.');
        }
      });
    };

    // Update
    self.updateStock = function (stock) {
      self.editForm.id(stock.id);
      self.editForm.name(stock.name);
      self.editForm.price(stock.price);
      self.editForm.volume(stock.volume);
      self.editForm.listingPrice(stock.listingPrice);
      self.editForm.listedDate(stock.listedDate);
      self.editForm.listedExchange(stock.listedExchange);
      self.showUpdateModal(true);
    };
    self.cancelEdit = function () {
      self.showUpdateModal(false);
    };
    self.saveStockUpdate = function () {
      self.isLoading(true);
      var updatedStockData = {
        stockId: Number(self.editForm.id()),
        stockName: self.editForm.name().trim(),
        stockPrice: Number(self.editForm.price()),
        stockVolume: Number(self.editForm.volume()),
        listingPrice: Number(self.editForm.listingPrice()),
        listedDate: self.editForm.listedDate().trim(),
        listedExchange: self.editForm.listedExchange().trim()
      };
      if (!updatedStockData.stockName || !updatedStockData.stockPrice || !updatedStockData.stockVolume) {
        alert('Name, Price, and Volume are required!');
        self.isLoading(false);
        return;
      }
      $.ajax({
        url: `http://localhost:8182/stocks/${updatedStockData.stockId}`,
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify(updatedStockData),
        success: function () {
          alert("Stock updated successfully!");
          self.showUpdateModal(false);
          self.listStocks();
        },
        error: function () {
          alert('Failed to update stock.');
        },
        complete: function () {
          self.isLoading(false);
        }
      });
    };

    // Delete
    self.deleteStock = function (stock) {
      self.deletingStock(stock);
      self.showDeleteConfirm(true);
    };
    self.cancelDelete = function () {
      self.showDeleteConfirm(false);
      self.deletingStock(null);
    };
    self.confirmDeleteStock = function () {
      var stock = self.deletingStock();
      if (!stock) return;
      self.isLoading(true);
      $.ajax({
        url: `http://localhost:8182/stocks/${stock.id}`,
        method: 'DELETE',
        timeout: 10000,
        success: function () {
          self.stockList.remove(stock);
          alert(`Stock ${stock.name} deleted!`);
        },
        error: function (xhr) {
          let errorMsg = 'Failed to delete stock.';
          if (xhr.status === 404) {
            errorMsg += ' Stock not found on server. Removing locally.';
            self.stockList.remove(stock);
          }
          alert(errorMsg);
        },
        complete: function () {
          self.isLoading(false);
          self.showDeleteConfirm(false);
          self.deletingStock(null);
        }
      });
    };

    // List stocks
    self.listStocks = function () {
      self.isLoading(true);
      self.errorMessage('');
      $.ajax({
        url: 'http://localhost:8182/stocks',
        method: 'GET',
        timeout: 10000,
        success: function (response) {
          let stocks = [];
          if (Array.isArray(response.stocks)) {
            stocks = response.stocks;
          } else if (response.data && Array.isArray(response.data)) {
            stocks = response.data;
          } else if (Array.isArray(response)) {
            stocks = response;
          } else {
            self.errorMessage('Unexpected data format from server');
            return;
          }
          const formattedStocks = stocks.map(stock => ({
            id: (stock.id || stock.stockId || '').toString(),
            name: stock.stockName || stock.name || '',
            price: stock.stockPrice || stock.price || '',
            volume: stock.stockVolume || stock.volume || '',
            listingPrice: stock.listingPrice || '',
            listedDate: stock.listedDate || '',
            listedExchange: stock.listedExchange || ''
          }));
          self.stockList(formattedStocks);
          if (formattedStocks.length === 0) {
            self.errorMessage('No stocks found in the database');
          }
        },
        error: function (xhr) {
          let errorMsg = 'Failed to load stocks.';
          if (xhr.status === 0) errorMsg += ' Cannot connect to server.';
          self.errorMessage(errorMsg);
        },
        complete: function () {
          self.isLoading(false);
        }
      });
    };

    self.clearError = function () { self.errorMessage(''); };

    this.connected = () => {
      accUtils.announce('Stocks page loaded.', 'assertive');
      document.title = "Stocks";
    };
    this.disconnected = () => {};
    this.transitionCompleted = () => {};
  }
  return StockViewModel;
});