import * as fs from "node:fs";
import path from "node:path";
import * as readline from "node:readline";


async function checkFiles(file1: string, file2: string): Promise<boolean> {


    if (!fs.existsSync(file1)) {
        throw new Error(`Not file: ${file1}`);
    }
    if (!fs.existsSync(file2)) {
        throw new Error(`Not file: ${file2}`);
    }

    const stat1 = fs.statSync(file1);
    const stat2 = fs.statSync(file2);
    if (stat1.size !== stat2.size) {
        return false;
    }
    return new Promise((resolve, reject) => {
        const stream1 = fs.createReadStream(file1, {highWaterMark: 128});
        const stream2 = fs.createReadStream(file2, {highWaterMark: 128});

        stream1.on('error', err => reject(`Error reading ${file1}: ${err.message}`));
        stream2.on("error", err => reject(`Error reading ${file2}: ${err.message}`))

        let buffer1: Buffer[] = [];
        let buffer2: Buffer[] = [];

        stream1.on('data', chunk => {
            buffer1.push(chunk as Buffer);
            checkArray()
        })

        stream2.on('data', chunk => {
            buffer2.push(chunk as Buffer)
            checkArray()
        })

        let stream1End = false;
        let stream2End = false;


        stream1.on('end', () => {
            stream1End = true;
            if (stream2End && buffer1.length === 0 && buffer2.length === 0) {
                resolve(true);
            }
        });

        stream2.on('end', () => {
            stream2End = true;
            if (stream1End && buffer1.length === 0 && buffer2.length === 0) {
                resolve(true);
            }
        });


        function checkArray() {
            while (buffer1.length && buffer2.length) {
                const chunk1 = buffer1.shift()!;
                const chunk2 = buffer2.shift()!;
                if (chunk1.length !== chunk2.length ||
                    !chunk1.equals(chunk2)) {
                    stream1.close();
                    stream2.close();
                    resolve(false);
                }
            }
        }

    })
}


// checkFiles(
//     path.join('src', 'files', 'file1.txt'),
//     path.join('src', 'files', 'file2.txt')
// )
//     .then(result => console.log(result ? 'The files are identical.' : 'The files are not identical.'))
//     .catch(err => console.error('Error', err));


const enterPath = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

enterPath.question("Enter path to the first file: ", (file1) => {
    enterPath.question("Enter path to the second file: ", (file2) => {
        checkFiles(path.resolve(file1), path.resolve(file2))
            .then(result => console.log(result ? "The files are identical" : "The files are not identical."))
            .catch(err => console.error("Error:", (err as Error).message));
        enterPath.close();
    });
});
