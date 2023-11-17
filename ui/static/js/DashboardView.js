import { User, XP, Audit, Skills } from "./GraphQLQueries.js";

export default class {
    constructor(rootManager, userID) {
        this.rootManager = rootManager;

        this.userID = userID;

        this.dashboardContainer = document.getElementById("mainContainer")
        this.navBar = document.getElementById("navbar")
        this.navbarUsername = document.getElementById("navbarUsername")
        this.logOutButton = document.getElementById("logout")

        this.userInfoTables = {
            userBaseInfo: [new User()],
            XPamount: [new XP(this.userID, "Div"), new XP(this.userID, "Piscine Go"), new XP(this.userID, "Piscine JS")],
            audit: [new Audit()],
            skills: [new Skills()],
        }
    }

    show() {
        this.navBar.style.display = "block";
        this.dashboardContainer.style.display = "block";
        this.bindEventListeners();
    }

    hide() {
        this.navBar.style.display = "none";
        this.dashboardContainer.style.display = "none";
        this.unbindEventListeners();
    }

    cleanup() {
        for (let tableID in this.userInfoTables) {
            document.querySelector(`#${tableID} tbody`).innerHTML = '';
        }
        for (let graph of document.querySelectorAll('.graph')) {
            graph.innerHTML = '';
        }
        this.navbarUsername.textContent = "";

    }
    // ---------------------------- EVENT LISTENERS ---------------------------

    bindEventListeners = () => {
        this.logOutButton.addEventListener("click", this.rootManager.handleLogOutClick);
    }

    unbindEventListeners = () => {
        this.logOutButton.removeEventListener("click", this.rootManager.handleLogOutClick);
    }

    // ------------------------ FILL IN USER DATA ----------------------

    forEachUserInfoTables(callback) {
        let idx = 0;
        for (let infoTable of Object.values(this.userInfoTables)) {
            for (let queryBlock of infoTable) {
                callback(queryBlock, idx);
                idx++;
            }
        }
    }

    showUsernameInNavbar() {
        this.navbarUsername.textContent = "Welcome, " + this.userInfoTables.userBaseInfo[0].getUserFirstName() + "! Have a look at your progress!";
    }

    showUserInformation() {
        for (let [tableID, infoTableBlocks] of Object.entries(this.userInfoTables)) {
            const tbody = document.querySelector(`#${tableID} tbody`);
            for (let infoTableBlock of infoTableBlocks) {
                infoTableBlock.showDataInTable(tbody);
            }
            if (tableID !== "userBaseInfo") {
                infoTableBlocks[0].drawGraph(document.getElementById(`${tableID}Graph`))
            }

        }
    }
}


