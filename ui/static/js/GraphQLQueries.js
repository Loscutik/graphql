//TODO use graphQL variable instead of using `${...}` in parametrs
//TODO change to use text of query instead of creating it in the function - func getGraphQLQuery will return query and vars
class GraphQLQueryCreator {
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

    showDataInTable(tbodyElm, queryResult) {
        console.log("data ", queryResult);
        const userIdentificationFields = this.details.user;
        const userIdentification = queryResult.user[0];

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

    showDataInTable(tbodyElm, queryResult) {
        console.log("data transaction ", queryResult);

        let totalXP = 0;
        for (let transaction of queryResult.transaction) {
            totalXP += transaction.amount;
        }
        let tr = createRowInTable(tbodyElm);
        createCellInRow(tr, queryResult.event_user[0].event.object.name);
        createCellInRow(tr, totalXP);

        createCellInRow(tr, queryResult.event_user[0].level);
        createCellInRow(tr, queryResult.transaction.length);
    }

    drawGraphPointsByProject(wrapperElm) {

        const svg = new SVGAElement("150", "150", "0 0 100 100")
        svg.addToElm(wrapperElm);
        this.drawGistOf(queryResult)

    }
}

class GraphSVG {
    constructor(width, height, viewBox) {
        this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        this.svg.setAttribute("width", width);
        this.svg.setAttribute("height", height);
        this.svg.setAttribute("viewBox", viewBox);
    }

    addToElm(elm) {
            elm.appendChild(this);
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

    showDataInTable(tbodyElm, queryResult) {
        console.log("data transaction ", queryResult);

        let totalRecieved = 0;
        for (let recieved of queryResult.recieved) {
            totalRecieved += recieved.amount;
        }
        let totalDone = 0;
        for (let done of queryResult.done) {
            totalDone += done.amount;
        }
        let tr = createRowInTable(tbodyElm);
        createCellInRow(tr, this.details.recieved.amount);
        createCellInRow(tr, totalRecieved);
        tr = createRowInTable(tbodyElm);
        createCellInRow(tr, this.details.done.amount);
        createCellInRow(tr, totalDone);

        tr = createRowInTable(tbodyElm);
        createCellInRow(tr, "Audits ratio");
        createCellInRow(tr, totalDone / totalRecieved);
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



    showDataInTable(tbodyElm, queryResult) {
        console.log("data ", queryResult);
        const userSkills = new Map();
        for (let project of queryResult.progress) {
            const projectSkills = project.object.parents[0].attrs.baseSkills;
            for (let skill in projectSkills) {
                if (!userSkills.has(skill) || projectSkills[skill] > userSkills.get(skill)) {
                    userSkills.set(skill, projectSkills[skill]);
                }
            }
        }

        for (let [skill, skillValue] of userSkills) {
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

function createRowInTable(tbodyElm) {
    const tr = document.createElement('tr');
    tbodyElm.appendChild(tr);
    return tr;
}
function createCellInRow(trElm, valueInCell) {
    const td = document.createElement('td');
    td.classList = "text-decoration-none ps-0 pt-1";
    td.textContent = valueInCell;

    trElm.appendChild(td);
    return td;
}
