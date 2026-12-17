// ===================== Select Elements =====================
var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.getElementById("photoPreview");
var searchInput = document.getElementById("searchInput");
var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var addContactBtn = document.getElementById("addContactBtn");
var modalTitle = document.getElementById("modalTitle");
var modalElement = document.getElementById("contactModal");
var contactModal = bootstrap.Modal.getOrCreateInstance(modalElement);

var avatarColors = ["grad-1", "grad-2", "grad-3", "grad-4", "grad-5", "grad-6"];
var updatedIndex;
var contactsList = [];

// ===================== Load From LocalStorage =====================
if (localStorage.getItem("contacts") !== null) {
  contactsList = JSON.parse(localStorage.getItem("contacts"));
}
displayContacts(contactsList);

function saveToLocalStorage() {
  localStorage.setItem("contacts", JSON.stringify(contactsList));
}

// ===================== Validation =====================
var regex = {
  fullName: /^[a-zA-Z\u0600-\u06FF ]{2,50}$/,
  phoneNumber: /^(\+2|002)?01[0125][0-9]{8}$/,
  emailAddress: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
};

function validateInput(input) {
  var value = input.value.trim();

  // Email is optional: an empty email is valid
  if (input.id === "emailAddress" && value === "") {
    input.classList.remove("is-invalid", "is-valid");
    return true;
  }

  if (regex[input.id].test(value)) {
    input.classList.add("is-valid");
    input.classList.remove("is-invalid");
    return true;
  } else {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");
    return false;
  }
}

// Validate while the user types
fullNameInput.addEventListener("input", function () {
  validateInput(fullNameInput);
  showInitialsInPreview();
});

// Show the initials in the photo circle while no photo is chosen
function showInitialsInPreview() {
  if (photoPreview.querySelector("img")) return;
  var initials = getInitials(fullNameInput.value);
  photoPreview.innerHTML = initials ? initials : `<i class="fas fa-user"></i>`;
}
phoneInput.addEventListener("input", function () {
  validateInput(phoneInput);
});
emailInput.addEventListener("input", function () {
  validateInput(emailInput);
});

function isFormValid() {
  var nameValid = validateInput(fullNameInput);
  var phoneValid = validateInput(phoneInput);
  var emailValid = validateInput(emailInput);

  if (!nameValid || !phoneValid || !emailValid) {
    var errors = [];
    if (!nameValid) errors.push("Name: letters and spaces only (2-50 characters)");
    if (!phoneValid) errors.push("Phone: a valid Egyptian number, e.g. 01012345678");
    if (!emailValid) errors.push("Email: a valid address, e.g. name@example.com");
    Swal.fire({
      icon: "error",
      title: "Please check your data",
      html: errors.join("<br>"),
    });
    return false;
  }
  return true;
}

function isPhoneDuplicated(phone, ignoreIndex) {
  for (var i = 0; i < contactsList.length; i++) {
    if (contactsList[i].phone === phone && i !== ignoreIndex) {
      Swal.fire({
        icon: "error",
        title: "Duplicate phone number",
        text: "A contact with this phone number already exists: " + contactsList[i].name,
      });
      return true;
    }
  }
  return false;
}

// ===================== Photo Preview =====================
photoInput.addEventListener("change", function () {
  if (photoInput.files[0]) {
    photoPreview.innerHTML = `<img src="images/${photoInput.files[0].name}" alt="Contact photo">`;
  }
});

// ===================== Add Contact =====================
saveBtn.addEventListener("click", addContact);

function addContact() {
  if (!isFormValid()) return;
  if (isPhoneDuplicated(phoneInput.value.trim(), -1)) return;

  var contact = {
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: favoriteInput.checked,
    isEmergency: emergencyInput.checked,
    image: photoInput.files[0] ? photoInput.files[0].name : "",
    color: avatarColors[Math.floor(Math.random() * avatarColors.length)],
  };

  contactsList.push(contact);
  saveToLocalStorage();
  displayContacts(contactsList);
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Added!",
    text: "Contact has been added successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

// ===================== Display =====================
function getInitials(name) {
  var words = name.trim().split(" ");
  var initials = "";
  for (var i = 0; i < words.length && initials.length < 2; i++) {
    if (words[i] !== "") initials += words[i][0];
  }
  return initials.toUpperCase();
}

function getAvatar(contact) {
  if (contact.image) {
    return `<img src="images/${contact.image}" alt="${contact.name}">`;
  }
  return getInitials(contact.name);
}

function displayContacts(list) {
  var cartona = "";

  // Early return when there is nothing to show
  if (list.length === 0) {
    var message = contactsList.length === 0 ? "No contacts yet. Click \"Add Contact\" to create your first one." : "No contacts found";
    document.getElementById("rowData").innerHTML = `
      <div class="col-12">
        <p class="empty-state"><i class="fas fa-address-book"></i>${message}</p>
      </div>`;
    updateStats();
    displaySidebar();
    return;
  }

  for (var i = 0; i < list.length; i++) {
    // Use the index in the original array so edit/delete work while searching
    var index = contactsList.indexOf(list[i]);
    var c = list[i];

    var groupTag = c.group ? `<span class="tag ${c.group}">${c.group.charAt(0).toUpperCase() + c.group.slice(1)}</span>` : "";
    var emergencyTag = c.isEmergency ? `<span class="tag emergency"><i class="fas fa-heart-pulse"></i> Emergency</span>` : "";
    var emailDetail = c.email ? `<div class="detail"><span class="icon-chip chip-purple"><i class="fas fa-envelope"></i></span>${c.email}</div>` : "";
    var addressDetail = c.address ? `<div class="detail"><span class="icon-chip chip-green"><i class="fas fa-location-dot"></i></span>${c.address}</div>` : "";
    var tags = groupTag || emergencyTag ? `<div class="tags">${groupTag}${emergencyTag}</div>` : "";

    cartona += `
      <div class="col-lg-6">
        <div class="contact-card">
          <div class="card-main">
            <div class="contact-top">
              <div class="contact-avatar ${getColor(c)}">
                ${getAvatar(c)}
                ${c.isFavorite ? `<span class="badge-dot star"><i class="fas fa-star"></i></span>` : ""}
                ${c.isEmergency ? `<span class="badge-dot pulse"><i class="fas fa-heart-pulse"></i></span>` : ""}
              </div>
              <div>
                <h4 class="contact-name">${c.name}</h4>
                <div class="detail"><span class="icon-chip chip-blue"><i class="fas fa-phone"></i></span>${c.phone}</div>
              </div>
            </div>
            ${emailDetail}
            ${addressDetail}
            ${tags}
          </div>
          <div class="card-actions">
            <div class="d-flex gap-2">
              <a href="tel:${c.phone}" class="action-btn call" title="Call"><i class="fas fa-phone"></i></a>
              ${c.email ? `<a href="mailto:${c.email}" class="action-btn email" title="Email"><i class="fas fa-envelope"></i></a>` : ""}
            </div>
            <div class="d-flex gap-2">
              <button class="action-btn fav ${c.isFavorite ? "active" : ""}" title="Favorite" onclick="toggleFavorite(${index})">
                <i class="${c.isFavorite ? "fas" : "far"} fa-star"></i>
              </button>
              <button class="action-btn emg ${c.isEmergency ? "active" : ""}" title="Emergency" onclick="toggleEmergency(${index})">
                <i class="${c.isEmergency ? "fas fa-heart-pulse" : "far fa-heart"}"></i>
              </button>
              <button class="action-btn" title="Edit" onclick="setFormForUpdate(${index})"><i class="fas fa-pen"></i></button>
              <button class="action-btn" title="Delete" onclick="deleteContact(${index})"><i class="fas fa-trash"></i></button>
            </div>
          </div>
        </div>
      </div>`;
  }

  document.getElementById("rowData").innerHTML = cartona;
  updateStats();
  displaySidebar();
}

// Older saved contacts may not have a gradient yet
function getColor(contact) {
  return contact.color && contact.color.indexOf("grad-") === 0 ? contact.color : "grad-1";
}

function sidebarCard(c, type) {
  return `
    <div class="col-md-6">
      <div class="mini-card">
        <div class="mini-avatar ${getColor(c)}">${getAvatar(c)}</div>
        <div class="mini-info">
          <h5>${c.name}</h5>
          <p>${c.phone}</p>
        </div>
        <a href="tel:${c.phone}" class="mini-call ${type === "favorites" ? "green" : "red"}" title="Call"><i class="fas fa-phone"></i></a>
      </div>
    </div>`;
}

function displaySidebar() {
  var favorites = "";
  var emergency = "";

  for (var i = 0; i < contactsList.length; i++) {
    if (contactsList[i].isFavorite) favorites += sidebarCard(contactsList[i], "favorites");
    if (contactsList[i].isEmergency) emergency += sidebarCard(contactsList[i], "emergency");
  }

  document.getElementById("favoritesList").innerHTML = favorites || `<div class="col-12"><p class="empty-state">No favorites yet</p></div>`;
  document.getElementById("emergencyList").innerHTML = emergency || `<div class="col-12"><p class="empty-state">No emergency contacts</p></div>`;
}

function updateStats() {
  var favoritesCount = 0;
  var emergencyCount = 0;

  for (var i = 0; i < contactsList.length; i++) {
    if (contactsList[i].isFavorite) favoritesCount++;
    if (contactsList[i].isEmergency) emergencyCount++;
  }

  document.getElementById("totalContacts").innerHTML = contactsList.length;
  document.getElementById("contactsCount").innerHTML = contactsList.length;
  document.getElementById("favoritesCount").innerHTML = favoritesCount;
  document.getElementById("emergencyCount").innerHTML = emergencyCount;
}

// ===================== Favorites & Emergency =====================
function toggleFavorite(index) {
  contactsList[index].isFavorite = !contactsList[index].isFavorite;
  saveToLocalStorage();
  searchContacts();
}

function toggleEmergency(index) {
  contactsList[index].isEmergency = !contactsList[index].isEmergency;
  saveToLocalStorage();
  searchContacts();
}

// ===================== Delete =====================
function deleteContact(index) {
  Swal.fire({
    title: "Delete Contact?",
    text: `Are you sure you want to delete ${contactsList[index].name}? This action cannot be undone.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#ef4444",
    cancelButtonColor: "#64748b",
    confirmButtonText: "Yes, delete it!",
  }).then(function (result) {
    if (result.isConfirmed) {
      contactsList.splice(index, 1);
      saveToLocalStorage();
      searchContacts();
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Contact has been deleted.",
        timer: 1500,
        showConfirmButton: false,
      });
    }
  });
}

// ===================== Update =====================
function setFormForUpdate(index) {
  updatedIndex = index;
  var c = contactsList[index];

  fullNameInput.value = c.name;
  phoneInput.value = c.phone;
  emailInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  favoriteInput.checked = c.isFavorite;
  emergencyInput.checked = c.isEmergency;
  photoInput.value = "";
  photoPreview.innerHTML = c.image ? `<img src="images/${c.image}" alt="${c.name}">` : getInitials(c.name);

  modalTitle.innerHTML = "Edit Contact";
  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
  contactModal.show();
}

updateBtn.addEventListener("click", updateContact);

function updateContact() {
  if (!isFormValid()) return;
  if (isPhoneDuplicated(phoneInput.value.trim(), updatedIndex)) return;

  var oldContact = contactsList[updatedIndex];

  contactsList[updatedIndex] = {
    name: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: favoriteInput.checked,
    isEmergency: emergencyInput.checked,
    // Keep the old photo if the user didn't choose a new one
    image: photoInput.files[0] ? photoInput.files[0].name : oldContact.image,
    color: getColor(oldContact),
  };

  saveToLocalStorage();
  searchContacts();
  contactModal.hide();

  Swal.fire({
    icon: "success",
    title: "Updated!",
    text: "Contact has been updated successfully.",
    timer: 1500,
    showConfirmButton: false,
  });
}

// ===================== Search =====================
searchInput.addEventListener("input", searchContacts);

function searchContacts() {
  var term = searchInput.value.trim().toLowerCase();
  var results = [];

  for (var i = 0; i < contactsList.length; i++) {
    if (
      contactsList[i].name.toLowerCase().includes(term) ||
      contactsList[i].phone.includes(term) ||
      contactsList[i].email.toLowerCase().includes(term)
    ) {
      results.push(contactsList[i]);
    }
  }

  displayContacts(results);
}

// ===================== Reset Form =====================
function clearForm() {
  var inputs = [fullNameInput, phoneInput, emailInput, addressInput, notesInput];
  for (var i = 0; i < inputs.length; i++) {
    inputs[i].value = "";
    inputs[i].classList.remove("is-valid", "is-invalid");
  }
  groupInput.value = "";
  favoriteInput.checked = false;
  emergencyInput.checked = false;
  photoInput.value = "";
  photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
}

// Opening the modal with "Add Contact" always starts with an empty form
addContactBtn.addEventListener("click", function () {
  clearForm();
  modalTitle.innerHTML = "Add New Contact";
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
});

// Clear everything when the modal closes
modalElement.addEventListener("hidden.bs.modal", clearForm);
