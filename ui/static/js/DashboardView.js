
// import { getCurrentISODate } from "./helpers.js";
// import { STRINGS } from "./ConstantStrings.js";

import * as graphQL from "./GraphQLQueries.js";
import * as XPJs from "./svg.js";

export default class {
    constructor(rootManager, userID) {
        this.rootManager = rootManager;

        this.userID = userID;

        this.dashboardContainer = document.getElementById("mainContainer")
        this.navBar = document.getElementById("navbar")
        this.navbarUsername = document.getElementById("navbarUsername")
        this.logOutButton = document.getElementById("logout")

        this.userBaseInfoElm = document.getElementById("userBaseInfo")
        this.XPamountElm = document.getElementById("XPamount")
        this.XPInTimePeriodElm = document.getElementById("XPInTimePeriod")
        this.auditMarksElm = document.getElementById("auditMarks")
        this.auditGraphElm = document.getElementById("auditGraph")
        this.skillsMarksElm = document.getElementById("fullPostContent")
        this.skillsGraphElm = document.getElementById("skillsGraph")

        this.userInfoTables = {
            userBaseInfo: [new graphQL.User()],
            XPamount: [new graphQL.XP(this.userID, "Div"), new graphQL.XP(this.userID, "Piscine Go"), new graphQL.XP(this.userID, "Piscine JS")],
            audit: [new graphQL.Audit()],
            skills: [new graphQL.Skills()],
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
        for(let graph of document.querySelectorAll('.graph')){
            graph.innerHTML ='';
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

    showUsernameInNavbar() {
        this.navbarUsername.textContent = "Welcome, " + this.userInfoTables.userBaseInfo[0].getUserFirstName() + "! Have a look at your progress!";
    }

    showUserInformation() {
        for (let [tableID, infoTableBlocks] of Object.entries(this.userInfoTables)) {
            const tbody = document.querySelector(`#${tableID} tbody`);
            for (let infoTableBlock of infoTableBlocks) {
                infoTableBlock.showDataInTable(tbody);
            }
        }
//TODO: put this in the loop
        this.userInfoTables.XPamount[0].drawGraph(document.getElementById("XPGraph"));
        this.userInfoTables.audit[0].drawGraph(document.getElementById("auditGraph"));
        this.userInfoTables.skills[0].drawGraph(document.getElementById("skillsGraph"));
    }

    forEachUserInfoTables(callback) {
        let idx = 0;
        for (let infoTable of Object.values(this.userInfoTables)) {
            for (let queryBlock of infoTable) {
                callback(queryBlock, idx);
                idx++;
            }
        }
    }


    // cleanNewPostFormErrors() {
    //     document.getElementById("newPostCategoryWrapper").classList.remove("is-invalid")
    //     document.getElementById("newPostCategoryLabel").innerHTML = "Pick a category";
    //     document.getElementById("newPostTitle").classList.remove("is-invalid")
    //     document.getElementById("newPostTitleLabel").innerHTML = "Post title";
    //     document.getElementById("newPostText").classList.remove("is-invalid")
    //     document.getElementById("newPostTextLabel").innerHTML = "Post text";
    // }

}


