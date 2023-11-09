//TODO use graphQL variable instead of using `${...}` in parametrs

import { SVGElement, Colors, Rect, Sector } from "./svg";

//TODO change to use text of query instead of creating it in the function - func getGraphQLQuery will return query and vars
export class GraphQLQueryCreator {
    getGraphQLQuery() {
        let query = ' { \n';
        for (let key in this.details) {
            query += key;
            if (typeof this.details[key] === "object") {
                query += this.details[key].parametrs + '\n' + addToGraphQLQuery(this.details[key]);
            }
        }
        query += '\n}';
        return query;
    }

    setGraphQLResult(queryResult) {
        this.queryResult = queryResult;
    }
}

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
        console.log("data ", this.queryResult);
        const userIdentificationFields = this.details.user;
        const userIdentification = this.queryResult.user[0];

        for (let key in userIdentificationFields) {
            if (typeof userIdentificationFields[key] === "object") {
                userIdentificationFields[key].showDataInTable(tbodyElm, userIdentification[key]);
            } else {
                let tr = createRowInTable(tbodyElm);
                createCellInRow(tr, userIdentificationFields[key]);
                createCellInRow(tr, userIdentification[key]);
            }
        }
    }

    getUserFirstName() {
        return this.queryResult.user[0].firstName
    }
}

// ----------------------XP BOARD----------------------------

export class XP extends GraphQLQueryCreator {
    constructor(userID, event) {
        super();

        this.event = event;
        this.details = {
            transaction: {
                amount: "Total XP",
                object: {
                    name: "project name",
                },
                createdAt: "audited at",
                parametrs: `(where: {type: { _eq: "xp"} _and:{event:{object:{name:{_iregex: "${event}.*"}}}}})`,
            },
            event_user: {
                level: "Level",
                event: {
                    object: {
                        name: "event"
                    }
                },

                parametrs: `(where: {userId:{ _eq: ${userID} } _and: {event: {object: {name: {_iregex: "${event}.*"}}}}})`,
            }
        };

        Object.defineProperty(this.details.transaction, "parametrs", { enumerable: false });
        Object.defineProperty(this.details.event_user, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
        console.log("data transaction ", queryResult);
        this.queryResult = queryResult;

        this.totalXP = 0;
        this.minAmount = this.maxAmount = queryResult.transaction[0].amount;
        for (let transaction of queryResult.transaction) {
            this.totalXP += transaction.amount;

            if (transaction.amount < this.minAmount) {
                this.minAmount = transaction.amount;
            } else if (transaction.amount > this.minAmount) {
                this.maxAmount = transaction.amount;
            }
        }

        this.eventFullName = queryResult.event_user[0].event.object.name;
        this.userLevel = queryResult.event_user[0].level;
        this.numberOfTransactions = queryResult.transaction.length;

        this.transactionsByCreatedData = queryResult.transaction.sort(function (a, b) {
            if (a.createdAt < b.createdAt) return -1;
            if (a.createdAt > b.createdAt) return 1;
            return 0;
        });
    }

    showDataInTable(tbodyElm) {
        let tr = createRowInTable(tbodyElm);
        createCellInRow(tr, this.eventFullName);

        createCellInRow(tr, this.totalXP);
        createCellInRow(tr, this.userLevel);
        createCellInRow(tr, this.numberOfTransactions);
    }

    drawGraph(wrapperElm) {
        this.graph = {
            viewBox: {
                height: this.maxAmount,
                width: this.numberOfTransactions,
            }
        };
        const svg = new SVGElement(wrapperElm, this.graph.viewBox);
        const xStart = 20;
        this.yAxis = 20;
        const gistWidth = 300 / this.numberOfTransactions;

        let x = xStart;
        for (let i = 0; i < this.queryResult.transaction.length; i++) {    
            x = this.drawGistOf(this.queryResult.transaction[i], x, gistWidth,svg);
        }

    }

    drawGistOf(transactionsResult, xS, width, svg) {
        const gist = new Rect(xS,this.yAxis, width, transactionsResult, svg );
        gist.color(Colors.green).mouseOn({
            Project: transactionsResult.object.name,
            Created: transactionsResult.createdAt,
            XPoints: transactionsResult.amount,
        });
        return xS + gistWidth;
    }
}

// ----------------------AUDIT BOARD----------------------------
export class Audit extends GraphQLQueryCreator {
    constructor() {
        super();

        this.details = {
            recieved: {
                amount: "Recieved",
                object: {
                    name: "Project",
                },

                parametrs: `:transaction (where: {type: { _eq: "down"}})`,
            },
            done: {
                amount: "Done",
                object: {
                    name: "Project",
                },

                parametrs: `:transaction (where: {type: { _eq: "up"}})`,
            },
        };

        Object.defineProperty(this.details.recieved, "parametrs", { enumerable: false });
        Object.defineProperty(this.details.done, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
        console.log("data transaction ", queryResult);

        this.totalRecieved = 0;
        for (let recieved of queryResult.recieved) {
            this.totalRecieved += recieved.amount;
        }

        this.totalDone = 0;
        for (let done of queryResult.done) {
            this.totalDone += done.amount;
        }
    }

    showDataInTable(tbodyElm) {
        let tr = createRowInTable(tbodyElm);
        createCellInRow(tr, this.details.recieved.amount);
        createCellInRow(tr, this.totalRecieved);

        tr = createRowInTable(tbodyElm);
        createCellInRow(tr, this.details.done.amount);
        createCellInRow(tr, this.totalDone);

        tr = createRowInTable(tbodyElm);
        createCellInRow(tr, "Audits ratio");
        createCellInRow(tr, this.totalDone / this.totalRecieved);
    }
}

// ------------------ USERS' SKILLS -----------------------
export class Skills extends GraphQLQueryCreator {
    constructor() {
        super();
        this.details = {
            progress: {
                object: {
                    parents: {
                        attrs: "Skills",
                    }
                },

                parametrs: '(where: {object:{type:{_eq: "project"}} _and: {isDone: {_eq: True}}})',
            },
        }
        Object.defineProperty(this.details.progress, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
        console.log("data ", queryResult);
        this.userSkills = new Map();
        for (let project of queryResult.progress) {
            const projectSkills = project.object.parents[0].attrs.baseSkills;
            for (let skill in projectSkills) {
                if (!this.userSkills.has(skill) || projectSkills[skill] > this.userSkills.get(skill)) {
                    this.userSkills.set(skill, projectSkills[skill]);
                }
            }
        }
    }

    showDataInTable(tbodyElm) {
        for (let [skill, skillValue] of this.userSkills) {
            let tr = createRowInTable(tbodyElm);
            createCellInRow(tr, skill);
            createCellInRow(tr, skillValue);
        }
    }
}


// -------------- ADD FIELDS TO A GRAPHQL QUERY --------------------

function addToGraphQLQuery(obj) {
    let query = ' { \n';
    for (let key in obj) {
        query += key + '\n';
        if (typeof obj[key] === "object") query += addToGraphQLQuery(obj[key]) + '\n';
    }
    query += '}\n';
    return query;
}

// ------------------------ CREATE TABLE CELLS----------------------

export function createRowInTable(tbodyElm) {
    const tr = document.createElement('tr');
    tbodyElm.appendChild(tr);
    return tr;
}
export function createCellInRow(trElm, valueInCell) {
    const td = document.createElement('td');
    td.classList = "text-decoration-none ps-0 pt-1";
    td.textContent = valueInCell;

    trElm.appendChild(td);
    return td;
}
