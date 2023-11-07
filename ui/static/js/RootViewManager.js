import LoginView from "./LoginView.js";
import DashboardView from "./DashboardView.js";

const LOGIN = "login"
const KoodGraphQLAPI = "https://01.kood.tech/api/graphql-engine/v1/graphql/"

export default class RootViewManager {
  constructor() {

    this.views = {
      login: new LoginView(this),

    };

    //TODO del : document.addEventListener(this.loginSuccess.eventName, this.handleSuccessfulLogin);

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
    this.authJWT = loginPayload.jwt;
    this.views.dashboard = new DashboardView(this, loginPayload.userID);
    this.getInfoForDashboard()
    .then((queriesResults) => {
    console.log("userRetrievedInfo", queriesResults)

    let idx = 0;
    for (let t = 0; t < tables.length; t++) {
      userInformations[tables[t].tableID] = [];
      for (let i = 0; i < tables[t].number; i++) {
        userInformations[tables[t].tableID].push(graphQLAnswers[idx]);
        idx++;
      }
    }
    this.views.dashboard.showUsernameInNavbar(queriesResults);
    this.views.dashboard.showUserInformation(queriesResults);
    this.switchView(this.views.dashboard)
  })
  .catch((error) => document.getElementById("errMessage").textContent = error);
  }

  async getInfoForDashboard() {
    const promisesOfFetchGraphQL = [];
    const tables = [];
    this.views.dashboard.forEachUserInfoTables((queryBlock)=>{
      let query = queryBlock.getGraphQLQuery();
        console.log(query)
        promisesOfFetchGraphQL.push(this.fetchGraphQL(query));

    });
    // for (let [tableID, infoTable] of Object.entries(this.views.dashboard.userInfoTables)) {
    //   for (let queryBlock of infoTable) {
    //     let query = queryBlock.getGraphQLQuery();
    //     console.log(query)
    //     promisesOfFetchGraphQL.push(this.fetchGraphQL(query));

    //   }
    //   tables.push({ tableID, number: infoTable.length });
    // }
    console.log("promises: ", promisesOfFetchGraphQL)
    return Promise.all(promisesOfFetchGraphQL)
      // .then(graphQLAnswers => {
      //   console.log("graphQLAnswers: ", graphQLAnswers)
      //   const userInformations = {};
      //   let idx = 0;
      //   for (let t = 0; t < tables.length; t++) {
      //     userInformations[tables[t].tableID] = [];
      //     for (let i = 0; i < tables[t].number; i++) {
      //       userInformations[tables[t].tableID].push(graphQLAnswers[idx]);
      //       idx++;
      //     }

      //   }

      //   return userInformations
      // })
      // .catch((error) => document.getElementById("errMessage").textContent = error);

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
