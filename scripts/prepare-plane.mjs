import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const folders = [
  "navigation",
  "hero",
  "customer-logos",
  "four-products-in-one",
  "customer-stories",
  "context-aware-plane-ai",
  "migration-to-plane",
  "core-project-capabilities",
  "self-hosting",
  "mobile-workspace",
  "apps-agents-and-integrations",
  "enterprise-security-and",
  "developer-tools-and-project",
  "closing-call-to-action",
  "footer",
];

const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
    );

for (const folder of folders) {
  const dir = `src/plane/sections/${folder}`;
  const files = walk(dir);
  const cssFiles = files.filter((f) => f.endsWith(".css"));

  // Collect keyframes & font-face names across all CSS files in this section
  const keyframeNames = new Map();
  const fontNames = new Map();

  for (const file of cssFiles) {
    const root = postcss.parse(fs.readFileSync(file, "utf8"));
    root.walkAtRules(/keyframes$/, (rule) => {
      if (!rule.params.startsWith(folder + "-")) {
        keyframeNames.set(rule.params, `${folder}-${rule.params}`);
      }
    });
    root.walkAtRules("font-face", (rule) => {
      rule.walkDecls("font-family", (d) => {
        const raw = d.value.replace(/['"]/g, "").trim();
        if (!raw.startsWith(folder + "-")) {
          fontNames.set(raw.toLowerCase(), `${folder}-${raw}`);
        }
      });
    });
  }

  for (const file of cssFiles) {
    const root = postcss.parse(fs.readFileSync(file, "utf8"));
    if (root.nodes.some((n) => n.type === "atrule" && n.name === "scope")) {
      continue;
    }

    // Rename @keyframes and animation references
    root.walkAtRules(/keyframes$/, (rule) => {
      rule.params = keyframeNames.get(rule.params) || rule.params;
    });
    root.walkDecls(/^(?:-webkit-)?animation(?:-name)?$/, (d) => {
      for (const [oldName, nextName] of keyframeNames) {
        d.value = d.value.replace(
          new RegExp(`(?<![\\w-])${oldName}(?![\\w-])`, "g"),
          nextName
        );
      }
    });

    // Rename @font-face families and font/font-family references
    root.walkAtRules("font-face", (rule) => {
      rule.walkDecls("font-family", (d) => {
        const raw = d.value.replace(/['"]/g, "").trim();
        const mapped = fontNames.get(raw.toLowerCase());
        if (mapped) d.value = `'${mapped}'`;
      });
    });
    root.walkDecls(/^(font|font-family)$/, (d) => {
      if (d.parent?.type === "atrule" && d.parent.name === "font-face") return;
      for (const [lowerOld, nextName] of fontNames) {
        const escaped = lowerOld.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        // Replace exact quoted "'inter'" / '"inter"' or bare standalone token not inside a multi-word quoted family
        d.value = d.value.replace(
          new RegExp(`(['"])${escaped}\\1|(?<![\\w'"-])${escaped}(?![\\w'"-])`, "gi"),
          `'${nextName}'`
        );
      }
    });

    // Clean standalone capture scrollbar/viewport hacks & rewrite html/body/:root -> :scope
    root.walkRules((rule) => {
      if (rule.parent?.type === "atrule" && /keyframes$/.test(rule.parent.name)) {
        return;
      }

      // Drop custom scrollbar styling captured from document root
      if (/::-webkit-scrollbar/.test(rule.selector)) {
        rule.remove();
        return;
      }

      const isDocSelector = /(^|[\s,])(?:html|body|:root)(?=$|[\s,:])/.test(
        rule.selector
      );
      const isMainSelector = /(^|[\s,])main(?=$|[\s,:])/.test(rule.selector);

      rule.walkDecls((decl) => {
        const prop = decl.prop.toLowerCase();
        const val = decl.value.trim().toLowerCase();

        // Remove standalone-capture scrollbar-gutter and 15px right-inset workarounds
        if (prop === "scrollbar-gutter") {
          decl.remove();
          return;
        }
        if (isDocSelector && prop === "overflow-y" && val === "scroll") {
          decl.remove();
          return;
        }
        if (folder === "navigation" && isDocSelector && prop === "min-height" && val === "100vh") {
          decl.remove();
          return;
        }
        if (
          (isDocSelector || isMainSelector) &&
          ((prop === "width" && /calc\(\s*100(?:%|vw)\s*-\s*15px\s*\)/.test(val)) ||
            (prop === "margin-right" && val === "15px"))
        ) {
          decl.remove();
          return;
        }
        if (
          folder === "navigation" &&
          rule.selector.includes(".menu-layer") &&
          prop === "width" &&
          val === "100vw"
        ) {
          decl.value = "100%";
        }
      });

      if (rule.nodes.length === 0) {
        rule.remove();
        return;
      }

      rule.selector = rule.selector.replace(
        /:root\b|(?<![\w.#-])(?:html|body)(?![\w-])/g,
        ":scope"
      );
    });

    // Remove now-empty @media blocks
    root.walkAtRules("media", (at) => {
      if (at.nodes.length === 0) at.remove();
    });

    // Hoist @font-face and @keyframes outside @scope
    const globals = [];
    root.walkAtRules(/^(font-face|(?:-webkit-)?keyframes)$/, (rule) => {
      globals.push(rule.remove());
    });

    const scope = postcss.atRule({
      name: "scope",
      params: `(.${folder}-root)`,
    });
    scope.append([...root.nodes]);
    root.removeAll();
    root.append(...globals, scope);

    fs.writeFileSync(file, root.toString() + "\n", "utf8");
  }
}

const pascal = (f) =>
  f
    .split("-")
    .map((s) => s[0].toUpperCase() + s.slice(1))
    .join("");

const imports = folders
  .map(
    (f) =>
      `import ${pascal(f)} from './sections/${f}/App.jsx';\nimport './sections/${f}/style.css';`
  )
  .join("\n");

const entries = folders.map((f) => `  ['${f}', ${pascal(f)}],`).join("\n");

const planeJsx = `${imports}

const sections = [
${entries}
];

export default function Plane() {
  const section =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('section')
      : null;

  return (
    <>
      {sections
        .filter(([folder]) => !section || folder === section)
        .map(([folder, Component]) => (
          <div
            key={folder}
            className={folder + '-root plane-section'}
            data-section={folder}
          >
            <Component />
          </div>
        ))}
    </>
  );
}
`;

fs.writeFileSync("src/plane/Plane.jsx", planeJsx, "utf8");
console.log(
  `Prepared ${folders.length} Plane sections, scoped all stylesheets, namespaced fonts/keyframes, and wrote src/plane/Plane.jsx.`
);
