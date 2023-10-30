import { DOMElements } from "./DOMElements.js";
import LoginView from "./LoginView.js";
//import DashboardView from "./DashboardView.js";

const LOGIN = "login"
const KoodGraphQLAPI = "https://01.kood.tech/api/graphql-engine/v1/graphql/"

export default class RootViewManager {
  constructor(loginSuccess) {
    this.loginSuccess = loginSuccess;
    //TODO after these classes are done properly
    this.views = {
      login: new LoginView(loginSuccess),
      //dashboard: new DashboardView(DOMElements, this.switchView, this.webSocketManager),
    };

    document.addEventListener(this.loginSuccess.eventName, handleSuccessfulLogin)

    this.currentView = this.views.login;
    this.currentView.show();
    setTimeout(() => {

      this.views.login.showAnimationLoginForm();

    }, 250)

    this._authJWT = "";

  }

  //Main function to switch between login, register, dashboard view
  switchView = (newView) => {
    if (this.currentView) {
      this.currentView.hide();
    }
    this.currentView = this.views[newView];
    this.currentView.show();
  }

  get authJWT() {
    return this._authJWT;
  }
  set authJWT(JWT) {
    this._authJWT = JWT;
  }

  async fetchGraphQL(query) {
    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    headers.append('Authorization', `Bearer ${this.loginSuccess.JWT}`);
    // let body = {
    //   query:
    //     `{
    //       user {
    //         id
    //       }
    //      }`
    // }
    const fetchInit = {
      method: "POST",
      headers,
      body: JSON.stringify({ query })
    }

    return fetch(KoodGraphQLAPI, fetchInit)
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
  }

  sendAllQueries() {
    let query = `{
      user {
        id
        login
        firstName
        lastName
        email
        createdAt
      }
    }`
    return this.fetchGraphQL(query)//.then(text=>console.log(text))
  }


  // TODO !!!! these

  // ------------------------------ HANDLE LOGIN ------------------------------

  handleSuccessfulLogin ()  {
    getInfoForDashboard() 

    this.views.dashboard.showUsernameInNavbar();
    //this.switchView(this.views.dashboard) 
  }

  getInfoForDashboard() {
    this.sendAllQueries()
      .then((text => console.log(text)))
      .catch((error) => document.getElementById("errMessage").textContent = error);
    //this.switchView(this.views.dashboard)  

  }

  // ----------------------------- HANDLE LOGOUT ------------------------------

  //After successful logout reply, remove cookie, reset views and show login screen
  handleLogOut = (payload) => {
    if (payload.result === STRINGS.SUCCESS) {
      this.views.dashboard.removeChatRecipientData();
      document.cookie = "forum_session_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      this.views.login.showLoggedOutView();
      this.switchView(STRINGS.LOGIN);
    }
  }

}