import LoginView from "./LoginView.js";
import DashboardView from "./DashboardView.js";

const LOGIN = "login"
const KoodGraphQLAPI = "https://01.kood.tech/api/graphql-engine/v1/graphql/"

export default class RootViewManager {
  constructor() {

    this.spinner = document.getElementById("loginSpinner")


    this.views = {
      login: new LoginView(this),

    };

    this.currentView = this.views.login;
    this.currentView.show();
    setTimeout(() => {

      this.views.login.showAnimationLoginForm();

    }, 200)

    this._authJWT = "";

  }

  //Main function to switch between login, register, dashboard view
  switchView = (newView) => {
    if (this.currentView) {
      this.currentView.hide();
    }
    this.currentView = newView;
    this.currentView.show();
  }

  get authJWT() {
    return this._authJWT;
  }
  set authJWT(JWT) {
    this._authJWT = JWT;
  }

  // ------------------------------ HANDLE LOGIN ------------------------------

  async handleSuccessfulLogin(loginPayload) {
    this.spinner.style.display = "block";
    this.authJWT = loginPayload.jwt;
    this.views.dashboard = new DashboardView(this, loginPayload.userID);
    this.getInfoForDashboard()
      .then((queriesResults) => {
        console.log("graphQLAnswers: ", queriesResults)
        
        this.views.dashboard.forEachUserInfoTables((queryBlock, idx) => {
          queryBlock.setGraphQLResult(queriesResults[idx].data);
        });
        
        this.views.dashboard.showUsernameInNavbar();
        this.views.dashboard.showUserInformation();
    this.spinner.style.display = "none";
    
    this.switchView(this.views.dashboard);
  })
  .catch((error) => {
        this.spinner.style.display = "none";
        document.getElementById("errMessage").textContent = error;
      });
  }

  async getInfoForDashboard() {
    const promisesOfFetchGraphQL = [];
    this.views.dashboard.forEachUserInfoTables((queryBlock) => {
      let query = queryBlock.getGraphQLQuery();
      console.log(query)
      promisesOfFetchGraphQL.push(this.fetchGraphQL(query));

    });

    console.log("promises: ", promisesOfFetchGraphQL)
    return Promise.all(promisesOfFetchGraphQL)
  }



  // ----------------------------- HANDLE LOGOUT ------------------------------

  //After successful logout reply, remove cookie, reset views and show login screen
  handleLogOutClick = () => {
    console.log('logouting...');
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
      body: JSON.stringify({ query })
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
