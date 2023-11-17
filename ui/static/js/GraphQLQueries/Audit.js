import { GraphQLQueryCreator } from "./GraphQLQueries.js";
import { CreateSvgElement, Rect, Text, Axis } from "./svg.js";
import { drawMarker, createRowInTable, createHeaderCellInRow, createCellInRow, toKb } from "./helpers.js";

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

        this.colors = {
            recieved: "blue",
            done: "yellow",
        };
    }

    setGraphQLResult(queryResult) {
        // save the results in the map where the key is the project's name and sorted by the received points
        this.projects = new Map();
        this.totalRecieved = 0;
        queryResult.recieved.sort((a, b) => {
            if (a.amount < b.amount) return -1;
            if (a.amount > b.amount) return 1;
            return 0;
        });

        // count received and done points: total and by each projects 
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

        // find max and min poins (for the graph scaling factor)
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
    }

    showDataInTable(tbodyElm) {
        // received points
        let tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, this.details.recieved.amount);
        createCellInRow(tr, toKb(this.totalRecieved));
        let td = createCellInRow(tr, "");
        drawMarker(td, this.colors.recieved);

        // done points
        tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, this.details.done.amount);
        createCellInRow(tr, toKb(this.totalDone));
        td = createCellInRow(tr, "");
        drawMarker(td, this.colors.done);

        //Audits ratio
        tr = createRowInTable(tbodyElm);
        createHeaderCellInRow(tr, "Audits ratio");
        createCellInRow(tr, (this.totalDone / this.totalRecieved).toFixed(2));
    }

    drawGraph(wrapperElm) {
        const coeff = 8;
        const viewBox = {
            width: coeff * 2 * (this.projects.size + 6),
        };
        viewBox.height = Math.round(viewBox.width / 1.3);

        const svg = CreateSvgElement(wrapperElm, viewBox);

        const xStart = 40;
        const yStart = viewBox.height - viewBox.height / 3;
        const scaleX = coeff;
        const scaleY = (yStart - scaleX) / this.totalByProjectMax;

        // draw axis
        const yLabels = [
            {
                amount: this.totalByProjectMin * scaleY,
                text: `${this.totalByProjectMin / 1000}Kb`
            },
            {
                amount: this.totalByProjectMax * scaleY,
                text: `${this.totalByProjectMax / 1000}Kb`
            },
        ];
        (new Axis(xStart, yStart, viewBox.width, 0, yLabels, svg)).colorLines("light_gray").colorMarks("light_gray").colorTextes("light_gray");

        // draw the graph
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
        (new Rect(x, yAxis - height, scaleX, height, svg))
            .color(this.colors.recieved);

        // Done
        x += scaleX;
        height = points.done * scaleY;
        (new Rect(x, yAxis - height, scaleX, height, svg))
            .color(this.colors.done);

        // labels - projects' names   
        (new Text(x, yAxis + scaleX, projectName, svg))
            .color("light_gray")
            .rotate(60, x, yAxis + scaleX);

        // received and done join
        height = Math.max(points.recieved, points.done) * scaleY;

        (new Rect(x - scaleX, yAxis - height, 2 * scaleX, height, svg))
            .stroke("light_gray").fill("light_paper")
            .mouseOn({
                Project: projectName,
                recieved: points.recieved,
                done: points.done,
            });
    }
}
