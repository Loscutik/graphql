import { DOMElements } from "./DOMElements.js";
import { atobURL } from "./helpers.js";

export default class LoginView {
  constructor(loginSuccess) {
    this.loginSuccess = loginSuccess;
    this.container = DOMElements.loginContainer
    this.welcomeText = DOMElements.loginWelcomeToText
    this.titleText = DOMElements.loginTitle
    this.spinner = DOMElements.loginSpinner
    this.loginMessage = DOMElements.loginMessage
    this.form = DOMElements.loginForm
    this.loginUsernameInput = DOMElements.loginUsernameInput
    this.loginPasswordInput = DOMElements.loginPasswordInput
  }

  show() {
    this.container.style.display = "block";
    this.container.classList.add("d-flex");
    this.bindEventListeners();
    this.loginUsernameInput.focus();
  }

  hide() {
    this.container.style.display = "none";
    this.container.classList.remove("d-flex");
    this.unbindEventListeners();
    this.unfocusLoginFields();
    this.clearLoginForm();
  }

  // ----------------------------- EVENT LISTENERS ----------------------------

  bindEventListeners() {
    this.form.addEventListener("submit", this.handleLoginFormSubmit.bind(this));
  }

  unbindEventListeners() {
    this.form.removeEventListener("submit", this.handleLoginFormSubmit);//TODO check if it really works
  }

  // -------------------------------SHOW LOGIN FORM -------------------------------

  showAnimationLoginForm() {
    this.hideLoadingScreen();
    //Timeouts for hideLoadingScreen animation
    setTimeout(() => {
      this.appearLoginForm();
      this.removeLoadingScreenAnimation()

      //For delaying browser autologin pop-up showing before animation is done
      setTimeout(() => {
        this.loginUsernameInput.focus();
      }, 200);

    }, 400)
  }

  setLoginFormShown() {
    this.hideLoadingScreen();
    this.removeLoadingScreenAnimation()
    this.appearLoginForm();
  }

  hideLoadingScreen() {
    this.spinner.style.display = "none";
    this.titleText.style.marginTop = "-12px";
  }

  removeLoadingScreenAnimation() {
    this.titleText.style.transition = "none";
    this.welcomeText.style.transition = "none";
    this.form.style.transition = "none";
  }

  appearLoginForm() {
    this.welcomeText.style.opacity = "1";
    this.form.style.opacity = "1";
  }

  //If user logs out, different message than on first visit is shown
  showLoggedOutView() {
    this.loginMessage.textContent = "Succesfully logged out";
  }

  // -------------------------------SUBMIT LOGIN FORM -----------------------------

  handleLoginFormSubmit(event) {
    event.preventDefault();
    this.clearErrorMarks();

    const username = this.loginUsernameInput.value;
    const password = this.loginPasswordInput.value;

    //Check if both fields are filled
    if (username.trim() === "") {
      this.showLoginFormError("loginUsername", "Username missing");
      return
    } else if (password.trim() === "") {
      this.showLoginFormError("loginPassword", "Password missing");
      return
    }

    this.sendLoginRequest(username, password)
      .then(result => {
        if (result.result === "success") {
          this.loginSuccess.JWT = result.payload;
          document.dispatchEvent(this.loginSuccess.event)
        } else {
          this.showLoginFormError(undefined, result.payload)
        }
      });
  }

  //To handle server's error message after login attempt
  //TODO handleLoginError = (payload) => {
  //   if (payload.data.startsWith("user")) {
  //     this.showLoginFormError("loginUsername", payload.data);
  //   } else {
  //     this.showLoginFormError("loginPassword", payload.data);
  //   }
  // }

  //Show login error message on according field
  showLoginFormError(field, message) {
    console.log("ahowErr: ", message);
    this.loginMessage.textContent = message;
    if (field) {
      this[field].classList.add("is-invalid");
      this[field].focus();
    } else {
      this.loginPasswordInput.focus();
    }
  }

  // ---------------------------- REQUEST -------------------------------------
  async sendLoginRequest(username, password) {
    let credentials
    try {
      credentials = btoa(`${username}:${password}`);
    } catch (err) {
      console.error(err);
      throw err;
    }
    const headers = new Headers();
    headers.append('Content-Type', 'text/plain');
    headers.append('Authorization', `Basic ${credentials}`);
    return fetch("https://01.kood.tech/api/auth/signin", { method: "POST", headers })
      .then(res => {
        if (res.ok) {
          return res.json()
        }

        if (res.status === 401) {
          throw "Error: User does not exist or password incorrect"
        } else {
          console.error("status: " + res.status)
          throw `API error: ${res.status}. Please try again.`
        }
      })
      .then(jwt => {
        let [header, payload, signature] = jwt.split('.');
        try {
          [header, payload] = [atob(header), atob(payload)];
        } catch (err) {
          console.error(err);
          throw err;
        }
        console.log("decode\nheader: ", header, "\npayload: ", payload);
        return {
          result: "success",
          payload: jwt
        }

      })
      .catch(err => {
        console.error(err);
        if (typeof err === "string") {
          return {
            result: "error",
            payload: err,
          }
        } else {
          return {
            result: "error",
            payload: `connection error: ${err.message}. Please try again.`
          }
        }
      })
  }

  // ---------------------------- NAVIGATING AWAY -----------------------------

  //If navigating away from login form, unfocus login fields
  unfocusLoginFields() {
    this.loginUsernameInput.blur();
    this.loginPasswordInput.blur();
  }

  //If navigating away, remove empty login form and remove error messages
  clearErrorMarks() {
    this.loginMessage.textContent = '';
    this.loginUsernameInput.classList.remove("is-invalid");
    this.loginPasswordInput.classList.remove("is-invalid");
  }

  clearLoginForm() {
    this.form.reset();
    this.clearErrorMarks();
  }
}