import { GraphQLQueryCreator } from "./GraphQLQueries.js";
import { CreateSvgElement, Rect, Text, Axis } from "./svg.js";
import { drawMarker, createRowInTable, createHeaderCellInRow, createCellInRow, toKb, turnIntoDateLocaleDateString } from "./helpers.js";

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
        };

        this.variables = [{
            name: "event",
            type: "String",
            value: `${event}.*`
        },
        {
            name: "userID",
            type: "Int",
            value: userID,
        },];

        Object.defineProperty(this.details.transaction, "parametrs", { enumerable: false });
        Object.defineProperty(this.details.event_user, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
        this.queryResult = queryResult;

        this.totalXP = 0;
        this.minAmount = this.maxAmount = queryResult.transaction[0].amount;
        for (let transaction of queryResult.transaction) {
            this.totalXP += transaction.amount;

            // find min and max XP amount
            if (transaction.amount < this.minAmount) {
                this.minAmount = transaction.amount;
            } else if (transaction.amount > this.maxAmount) {
                this.maxAmount = transaction.amount;
            }
        }

        this.eventFullName = queryResult.event_user[0].event.object.name;
        this.userLevel = queryResult.event_user[0].level;
        this.numberOfTransactions = queryResult.transaction.length;

        // sort transactions by date created
        this.transactionsByCreatedData = queryResult.transaction.sort(function (a, b) {
            if (a.createdAt < b.createdAt) return -1;
            if (a.createdAt > b.createdAt) return 1;
            return 0;
        });
    }

    showDataInTable(tbodyElm) {
        let tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, this.eventFullName);

        let td = createCellInRow(tr, toKb(this.totalXP));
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
        const viewBox = {
            width: coeff * (this.numberOfTransactions + 6),
        };
        viewBox.height = Math.round(viewBox.width / 1.3);

        const svg = CreateSvgElement(wrapperElm, viewBox);

        const xStart = 40;
        const yStart = viewBox.height - viewBox.height / 3;
        const scaleX = coeff;
        const scaleY = (yStart - scaleX) / this.maxAmount;

        // draw axis
        const yLabels = [
            {
                amount: this.minAmount * scaleY,
                text: `${this.minAmount / 1000}Kb`
            },
            {
                amount: this.maxAmount * scaleY,
                text: `${this.maxAmount / 1000}Kb`
            },
        ];
        (new Axis(xStart, yStart, viewBox.width, 0, yLabels, svg)).colorLines("green").colorMarks("green").colorTextes("green");

        // draw the graph
        for (let i = 0; i < this.queryResult.transaction.length; i++) {
            this.drawGistOf(this.queryResult.transaction, i, xStart, yStart, scaleX, scaleY, svg);
        }

    }

    drawGistOf(transactionsResults, idx, xStart, yStart, scaleX, scaleY, svg) {
        const height = transactionsResults[idx].amount * scaleY;
        const x = xStart + idx * scaleX;
        const projectCreatedAt = turnIntoDateLocaleDateString(transactionsResults[idx].createdAt);

        const gist = new Rect(x, yStart - height, scaleX, height, svg);
        gist.color("green")
            .mouseOn({
                Project: transactionsResults[idx].object.name,
                Created: projectCreatedAt,
                XPoints: transactionsResults[idx].amount,
            });

        // labels - projects' names
        const middle = scaleX / 2;
        (new Text(x + middle, yStart + middle, transactionsResults[idx].object.name, svg))
            .color("green")
            .rotate(60, x + middle, yStart + middle);


    }
}
