import { GraphQLQueryCreator } from "./GraphQLQueries.js";
import { CreateSvgElement, Circle, Sector, Line, Text } from "./svg.js";
import { createRowInTable, createHeaderCellInRow, createCellInRow, } from "./helpers.js";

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
        };
        Object.defineProperty(this.details.progress, "parametrs", { enumerable: false });
    }

    setGraphQLResult(queryResult) {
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
        const viewBox = {
            width: 500
        };
        viewBox.height = viewBox.width;
        const svg = CreateSvgElement(wrapperElm, viewBox);

        const xCentre = viewBox.width / 2;
        const yCentre = viewBox.height / 2;
        const R = viewBox.width / 2 - viewBox.width / 10;
        const sectorAngleRadian = 2 * Math.PI / this.userSkills.size;

        (new Circle(xCentre, yCentre, R, svg)).color("yellow");

        // radial lines
        for (let i = 0; i < this.userSkills.size; i++) {
            let angle = i * sectorAngleRadian;
            (new Line(xCentre, yCentre, xCentre + R * Math.sin(angle), yCentre - R * Math.cos(angle), svg)).color("blue");
            // marks for every 10%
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
        new Sector(xCentre, yCentre, R * amount / 100, sectorAngle, currentRotateAngle * 180 / Math.PI, svg)
            .color("blue")
            .mouseOn({
                Skill: skillName,
                Amount: amount,
            });

        // labels - skills' names    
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
        }, 400);
    }
}
