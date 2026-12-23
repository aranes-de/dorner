const fs = require("node:fs");
const path = require("node:path");

const lies = (relPfad) => fs.readFileSync(path.join(__dirname, relPfad), "utf-8");

module.exports = function (eleventyConfig) {
    eleventyConfig.addPassthroughCopy({ "src/images": "images" });
    eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts" });
    eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
    eleventyConfig.addWatchTarget("src/css/");
    eleventyConfig.addWatchTarget("src/js/");

    // CSS und JS eingebettet ausliefern: Der Draft-Server komprimiert nur HTML.
    eleventyConfig.addShortcode("inlineCss", (relPfad) =>
        lies(relPfad)
            .replace(/\/\*[\s\S]*?\*\//g, "")
            .replace(/\s+/g, " ")
            .replace(/\s*([{};,>])\s*/g, "$1")
            .replace(/;}/g, "}")
            .trim()
    );
    eleventyConfig.addShortcode("inlineJs", (relPfad) =>
        lies(relPfad)
            .replace(/^\s*\/\/.*$/gm, "")
            .replace(/\n\s+/g, "\n")
            .replace(/\n+/g, "\n")
            .trim()
    );

    return {
        dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    };
};
