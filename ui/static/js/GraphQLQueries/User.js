import { GraphQLQueryCreator } from "./GraphQLQueries.js";
import { turnIntoDateLocaleDateString } from "./helpers.js";
import { createRowInTable, createHeaderCellInRow, createCellInRow, } from "./helpers.js";

// ---------------BASE USERS' IDENTIFICATION----------------

export class User extends GraphQLQueryCreator {
    constructor() {
        super();
        this.details = {
            user: {
                login: "Login",
                firstName: "First Name",
                lastName: "Last Name",
                email: "Email",
                createdAt: "Created at",

                parametrs: '',
            }
        };

        Object.defineProperty(this.details.user, "parametrs", { enumerable: false });
    }

    showDataInTable(tbodyElm) {
        const userIdentificationFields = this.details.user;
        const userIdentification = this.queryResult.user[0];

        for (let key in userIdentificationFields) {
            if (typeof userIdentificationFields[key] === "object") {
                userIdentificationFields[key].showDataInTable(tbodyElm, userIdentification[key]);
            } else {
                let tr = createRowInTable(tbodyElm);
                createHeaderCellInRow(tr, userIdentificationFields[key]);
                if (key === 'createdAt') {
                    createCellInRow(tr, turnIntoDateLocaleDateString(userIdentification[key]));
                } else {
                    createCellInRow(tr, userIdentification[key]);
                }

            }
        }
    }

    getUserFirstName() {
        return this.queryResult.user[0].firstName;
    }
}
