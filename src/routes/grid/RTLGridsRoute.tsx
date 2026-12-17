import {
  Block,
  Box,
  Code,
  ExternalLink,
  Header,
  LoadingSpinner
} from "react-lib-tools";
import RtlGridMarkdown from "../../../public/generated/examples/RtlGrid.json";
import { RtlExample } from "./examples/RtlGrid";
import { useContacts } from "./hooks/useContacts";

export default function RTLGridsRoute() {
  const contacts = useContacts();

  return (
    <Box direction="column" gap={4}>
      <Header section="Other" title="Right to left content" />
      <div>
        Grids can also display right to left languages (like Arabic). Use the{" "}
        <code>dir</code> prop to set content directionality. When it is omitted,
        the grid detects direction from its computed CSS <code>direction</code>{" "}
        (including{" "}
        <ExternalLink href="https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/dir">
          <code>dir</code> attributes
        </ExternalLink>{" "}
        on ancestors).
      </div>
      <div>
        Detected direction is read once, when the grid mounts. If direction can
        change while the grid is mounted (for example, when switching between
        English and Arabic), pass the <code>dir</code> prop so the grid updates.
      </div>
      <div>
        Using the same data as from the previous example, here is a grid
        rendered right to left.
      </div>
      <Block className="h-50 overflow-auto" data-focus-within="bold">
        {!contacts.length && <LoadingSpinner />}
        <RtlExample contacts={contacts} />
      </Block>
      <Code html={RtlGridMarkdown.html} />
    </Box>
  );
}
