import LoginView from "./LoginView.js";
import DashboardView from "./DashboardView.js";

const KoodGraphQLAPI = "https://01.kood.tech/api/graphql-engine/v1/graphql/";

export default class RootViewManager {
  constructor() {

    this.spinner = document.getElementById("loginSpinner")

    this.views = {
      login: new LoginView(this),

    };

    this._authJWT = "";

    this.currentView = this.views.login;

    this.start();

  }

  get authJWT() {
    return this._authJWT;
  }
  set authJWT(JWT) {
    this._authJWT = JWT;
  }

  // --------------------------------- VIEWS ---------------------------------
  start() {
    this.currentView.show();
    setTimeout(() => {
      this.views.login.showAnimationLoginForm();
    }, 100)
  }

  //Main function to switch between login, register, dashboard view
  switchView = (newView) => {
    if (this.currentView) {
      this.currentView.hide();
    }
    this.currentView = newView;
    this.currentView.show();
  }

  // ------------------------------ HANDLE LOGIN ------------------------------

  async handleSuccessfulLogin(loginPayload) {

    this.authJWT = loginPayload.jwt;

    this.views.dashboard = new DashboardView(this, loginPayload.userID);

    this.getInfoForDashboard()
      .then((queriesResults) => {
        this.views.dashboard.forEachUserInfoTables((queryBlock, idx) => {
          queryBlock.setGraphQLResult(queriesResults[idx].data);
        });

        this.views.dashboard.showUsernameInNavbar();
        this.views.dashboard.showUserInformation();

        this.switchView(this.views.dashboard);
      })
      .catch((error) => {
        document.getElementById("errMessage").textContent = error;
      });
  }

  async getInfoForDashboard() {
    const promisesOfFetchGraphQL = [];
    this.views.dashboard.forEachUserInfoTables((queryBlock) => {
      let query = queryBlock.getGraphQLQuery();
      console.info(query);

      promisesOfFetchGraphQL.push(this.fetchGraphQL(query));
    });

    return Promise.all(promisesOfFetchGraphQL)
  }

  // ----------------------------- HANDLE LOGOUT ------------------------------

  handleLogOutClick = () => {
    this.views.dashboard.cleanup();
    this.views.login.showLoggedOutView();
    this.switchView(this.views.login);
  }

  // ------------------------------ FETCH GRAPHQL DATA ------------------------

  async fetchGraphQL(query) {
    const headers = new Headers();
    headers.append('Content-Type', 'application/json');
    headers.append('Authorization', `Bearer ${this.authJWT}`);

    const fetchInit = {
      method: "POST",
      headers,
      body: JSON.stringify(query)
    }

    return fetch(KoodGraphQLAPI, fetchInit)
      .then(res => {
        if (res.ok) {
          return res.json()
        } else {
          console.error("status: " + res.status)
          throw `API error: ${res.status}. Please try again.`
        }
      }).catch(err => {
        console.error("fetch error: " + err.message)
      })
  }
}
