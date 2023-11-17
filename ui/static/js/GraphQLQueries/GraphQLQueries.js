//TODO may be change to use text of query instead of creating it in the function - func getGraphQLQuery will return query and vars
export class GraphQLQueryCreator {
    getGraphQLQuery() {
        const queryName = this.constructor.name;
        // compose variables for query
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

        // create query string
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


