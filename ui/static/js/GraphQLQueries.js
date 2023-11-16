//TODO use graphQL variable instead of using `${...}` in parametrs

import { CreateSvgElement, Rect, Circle, Sector, Line, Text, Axises } from "./svg.js";
import { turnIntoDateLocaleDateString } from "./helpers.js";

//TODO may be change to use text of query instead of creating it in the function - func getGraphQLQuery will return query and vars
export class GraphQLQueryCreator {
    getGraphQLQuery() {
        const queryName = this.constructor.name;
        let varsDeclaration;
        let variables = {};
        if (this.variables?.length > 0) {
            varsDeclaration = '(';
            for (let variable of this.variables) {
                varsDeclaration += ` $${variable.name}: ${variable.type} `;
                variables[variable.name] = variable.value;
            }
            varsDeclaration += ')';
        } else {
            varsDeclaration = '';
        }

        let query = `query ${queryName}${varsDeclaration} { \n`;
        for (let key in this.details) {
            query += key;
            if (typeof this.details[key] === "object") {
                query += this.details[key].parametrs + '\n' + addToGraphQLQuery(this.details[key]);
            }
        }
        query += '\n}';



        return { query, variables };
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
        return this.queryResult.user[0].firstName
    }
}

// ----------------------XP BOARD----------------------------

export class XP extends GraphQLQueryCreator {
    constructor(userID, event) {
        super();

        this.event = event;
        const regex = `${event}.*`;
        this.details = {
            transaction: {
                amount: "Total XP",
                object: {
                    name: "project name",
                },
                createdAt: "audited at",
                parametrs: `(where: {type: { _eq: "xp"} _and:{event:{object:{name:{_iregex: $event}}}}})`,
            },
            event_user: {
                level: "Level",
                event: {
                    object: {
                        name: "event"
                    }
                },

                parametrs: `(where: {userId:{ _eq: $userID } _and: {event: {object: {name: {_iregex: $event}}}}})`,
            }
        }
        
        this.variables = [{
            name: "event",
            type: "String",
            value: `${event}.*`
        },
        {
            name: "userID",
            type: "Int",
            value: userID,
        },]

        Object.defineProperty(this.details.transaction, "parametrs", { enumerable: false });
        Object.defineProperty(this.details.event_user, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
        this.queryResult = queryResult;

        this.totalXP = 0;
        this.minAmount = this.maxAmount = queryResult.transaction[0].amount;
        for (let transaction of queryResult.transaction) {
            this.totalXP += transaction.amount;

            if (transaction.amount < this.minAmount) {
                this.minAmount = transaction.amount;
            } else if (transaction.amount > this.maxAmount) {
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
        createHeaderCellInRow(tr, this.eventFullName);

        let td = createCellInRow(tr, `${Math.round(this.totalXP / 1000)} Kb`);
        td.classList.add("text-center");
        td = createCellInRow(tr, this.userLevel);
        td.classList.add("text-center");
        td = createCellInRow(tr, this.numberOfTransactions);
        td.classList.add("text-center");

        if (this.eventFullName.toLowerCase().startsWith("div")) {
            td = createCellInRow(tr, "");
            drawMarker(td, "green");
        }
    }

    drawGraph(wrapperElm) {
        const coeff = 20;
        const viewBox = {}
        viewBox.width = coeff * (this.numberOfTransactions + 6);
        viewBox.height = Math.round(viewBox.width / 1.3);

        const xStart = 40;
        const yStart = viewBox.height - viewBox.height / 3;
        const scaleX = coeff;
        const scaleY = (yStart - scaleX) / this.maxAmount;

        const svg = CreateSvgElement(wrapperElm, viewBox);

        const yLabels = [
            {
                amount: this.minAmount * scaleY,
                text: `${this.minAmount / 1000}Kb`
            },
            {
                amount: this.maxAmount * scaleY,
                text: `${this.maxAmount / 1000}Kb`
            },];
        (new Axises(xStart, yStart, viewBox.width, 0, yLabels, svg)).colorLines("green").colorMarks("green").colorTextes("green");

        for (let i = 0; i < this.queryResult.transaction.length; i++) {
            this.drawGistOf(this.queryResult.transaction, i, xStart, yStart, scaleX, scaleY, svg);
        }

    }

    drawGistOf(transactionsResults, idx, xAxis, yAxis, scaleX, scaleY, svg) {
        const height = transactionsResults[idx].amount * scaleY;
        const x = xAxis + idx * scaleX
        const createdAt = turnIntoDateLocaleDateString(transactionsResults[idx].createdAt);

        const gist = new Rect(x, yAxis - height, scaleX, height, svg);
        gist.color("green")
            .mouseOn({
                Project: transactionsResults[idx].object.name,
                Created: createdAt,
                XPoints: transactionsResults[idx].amount,
            });

        const middle = scaleX / 2;
        (new Text(x + middle, yAxis + middle, transactionsResults[idx].object.name, svg))
            .color("green")
            .rotate(60, x + middle, yAxis + middle);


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
        // save the results in the map where the key is the project's name and sorted by the received points
        this.projects = new Map();
        this.totalRecieved = 0;
        queryResult.recieved.sort((a, b) => {
            if (a.amount < b.amount) return -1;
            if (a.amount > b.amount) return 1;
            return 0;
        })
        // process with received points
        for (let recieved of queryResult.recieved) {
            this.totalRecieved += recieved.amount;

            if (this.projects.has(recieved.object.name)) {
                this.projects.get(recieved.object.name).recieved += recieved.amount;
            } else {
                this.projects.set(recieved.object.name,
                    {
                        recieved: recieved.amount,
                        done: 0
                    });
            }
        }

        // process with done points
        this.totalDone = 0;
        for (let done of queryResult.done) {
            this.totalDone += done.amount;

            if (this.projects.has(done.object.name)) {
                this.projects.get(done.object.name).done += done.amount;
            } else {
                this.projects.set(done.object.name,
                    {
                        recieved: 0,
                        done: done.amount
                    });
            }
        }

        // find max and min poins (for the graph)
        this.totalByProjectMin = this.totalDone > this.totalRecieved ? this.totalDone : this.totalRecieved;
        this.totalByProjectMax = 0;
        for (let points of this.projects.values()) {
            if (points.recieved !== 0) {
                if (points.recieved < this.totalByProjectMin) {
                    this.totalByProjectMin = points.recieved;
                } else if (points.recieved > this.totalByProjectMax) {
                    this.totalByProjectMax = points.recieved;
                }
            }

            if (points.done !== 0) {
                if (points.done < this.totalByProjectMin) {
                    this.totalByProjectMin = points.done;
                } else if (points.done > this.totalByProjectMax) {
                    this.totalByProjectMax = points.done;
                }
            }
        }

        this.colors = {
            recieved: "blue",
            done: "yellow",
        }

    }

    showDataInTable(tbodyElm) {
        let tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, this.details.recieved.amount);
        createCellInRow(tr, `${Math.round(this.totalRecieved / 1000)} Kb`);
        let td = createCellInRow(tr, "");
        drawMarker(td, this.colors.recieved);

        tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, this.details.done.amount);
        createCellInRow(tr, `${Math.round(this.totalDone / 1000)} Kb`);
        td = createCellInRow(tr, "");
        drawMarker(td, this.colors.done);

        tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, "Audits ratio");
        createCellInRow(tr, (this.totalDone / this.totalRecieved).toFixed(2));
    }

    drawGraph(wrapperElm) {
        const coeff = 8;
        const viewBox = {}
        viewBox.width = coeff * 2 * (this.projects.size + 6);
        viewBox.height = Math.round(viewBox.width / 1.3);

        const xStart = 40;
        const yStart = viewBox.height - viewBox.height / 3;
        const scaleX = coeff;
        const scaleY = (yStart - scaleX) / this.totalByProjectMax;

        const svg = CreateSvgElement(wrapperElm, viewBox);

        const yLabels = [
            {
                amount: this.totalByProjectMin * scaleY,
                text: `${this.totalByProjectMin / 1000}Kb`
            },
            {
                amount: this.totalByProjectMax * scaleY,
                text: `${this.totalByProjectMax / 1000}Kb`
            },];
        (new Axises(xStart, yStart, viewBox.width, 0, yLabels, svg)).colorLines("light_gray").colorMarks("light_gray").colorTextes("light_gray");

        let idx = 0;
        this.projects.forEach((points, projectName) => {
            this.drawGistOf(projectName, points, idx, xStart, yStart, scaleX, scaleY, svg);
            idx++;
        });

    }

    drawGistOf(projectName, points, idx, xAxis, yAxis, scaleX, scaleY, svg) {
        // Received
        let x = xAxis + 2 * idx * scaleX;
        let height = points.recieved * scaleY;

        let gist = new Rect(x, yAxis - height, scaleX, height, svg);
        gist.color(this.colors.recieved);

        // Done
        x += scaleX;
        height = points.done * scaleY;

        gist = new Rect(x, yAxis - height, scaleX, height, svg);
        gist.color(this.colors.done);

        (new Text(x, yAxis + scaleX, projectName, svg))
            .color("light_gray")
            .rotate(60, x, yAxis + scaleX);

        // received and done 
        height = Math.max(points.recieved, points.done) * scaleY;

        gist = new Rect(x - scaleX, yAxis - height, 2 * scaleX, height, svg);
        gist.stroke("light_gray").fill("light_paper")
            .mouseOn({
                Project: projectName,
                recieved: points.recieved,
                done: points.done,
            });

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
            createHeaderCellInRow(tr, skill);
            createCellInRow(tr, `${skillValue}%`);
        }
    }

    drawGraph(wrapperElm) {
        const viewBox = {}
        viewBox.width = 500;
        viewBox.height = viewBox.width;

        const xCentre = viewBox.width / 2;
        const yCentre = viewBox.height / 2;
        const R = viewBox.width / 2 - viewBox.width / 20;
        const sectorAngleRadian = 2 * Math.PI / this.userSkills.size;
        // const scaleX = coeff;
        // const scaleY = (yStart - scaleX) / this.totalByProjectMax;

        const svg = CreateSvgElement(wrapperElm, viewBox);
        (new Circle(xCentre, yCentre, R, svg)).color("yellow");

        // radial lines
        for (let i = 0; i < this.userSkills.size; i++) {
            let angle = i * sectorAngleRadian;
            (new Line(xCentre, yCentre, xCentre + R * Math.sin(angle), yCentre - R * Math.cos(angle), svg)).color("blue");
            for (let i = 1; i < 10; i++) {
                let r = R * i / 10;
                (new Circle(xCentre + r * Math.sin(angle), yCentre - r * Math.cos(angle), 1, svg)).color("blue");
            }
        }

        let idx = 0;
        const textPlaceRadius = R * 1.05;
        this.userSkills.forEach((amount, skillName) => {
            this.drawGistOf(skillName, amount, idx, xCentre, yCentre, R, sectorAngleRadian, textPlaceRadius, svg);
            idx++;
        });

    }
    drawGistOf(skillName, amount, idx, xCentre, yCentre, R, sectorAngle, textPlaceRadius, svg) {
        const currentRotateAngle = sectorAngle * idx;
        let gist = new Sector(xCentre, yCentre, R * amount / 100, sectorAngle, currentRotateAngle * 180 / Math.PI, svg);
        gist.color("blue")
            .mouseOn({
                Skill: skillName,
                Amount: amount,
            });

        const fontSize = 12;
        const text = (new Text(0, 0, skillName, svg))
            .color("light_gray")
            .setFontSize(fontSize);

        // wait until the browser has loaded the text to use getBoundingClientRect()
        setTimeout(() => {
            const textWidth = text.shape.getBoundingClientRect().width;
            const shiftTextAngle = currentRotateAngle + Math.sin(sectorAngle / 2) - textWidth / textPlaceRadius / 2;
            const x = xCentre + textPlaceRadius * Math.sin(shiftTextAngle);
            const y = yCentre - textPlaceRadius * Math.cos(shiftTextAngle);
            text.move(x, y)
                .rotate((currentRotateAngle + 0.5 * sectorAngle) * 180 / Math.PI, x, y);
        }, 400)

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
    td.classList = "text-decoration-none";
    td.textContent = valueInCell;

    trElm.appendChild(td);
    return td;
}

function createHeaderCellInRow(trElm, valueInCell) {
    const th = document.createElement('th');
    th.classList = "text-decoration-none";
    th.setAttribute("scope", "row");
    th.textContent = valueInCell;

    trElm.appendChild(th);
    return th;
}

function drawMarker(wrapperElm, color) {
    setTimeout(() => {
        const size = wrapperElm.getBoundingClientRect().height / 2;

        const svg = CreateSvgElement(wrapperElm, { width: size, height: size }, size, size);
        (new Rect(1, 1, size - 2, size - 2, svg)).color(color);
    }, 200);
}


