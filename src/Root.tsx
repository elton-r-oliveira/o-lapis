import { Composition } from "remotion";
import { Canal327Composition } from "./Canal327";
import { TesteMascote } from "./cenas/TesteMascote";
import { TesteSala } from "./cenas/TesteSala";
import { TesteCrianca } from "./cenas/TesteCrianca";
import { TesteMascoteAnimado } from "./cenas/TesteMascoteAnimado";
import { TesteTelaNova } from "./cenas/TesteTelaNova";
import { TesteSombrio } from "./cenas/TesteSombrio";
import { TesteReflexo } from "./cenas/TesteReflexo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Canal327Composition />
      <Composition
        id="TesteMascote"
        component={TesteMascote}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TesteSala"
        component={TesteSala}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TesteCrianca"
        component={TesteCrianca}
        durationInFrames={60}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TesteMascoteAnimado"
        component={TesteMascoteAnimado}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TesteTelaNova"
        component={TesteTelaNova}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ variante: "arcoIris" as const, guia: false }}
      />
      <Composition
        id="TesteReflexo"
        component={TesteReflexo}
        durationInFrames={30}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ variante: "silhueta" as const }}
      />
      <Composition
        id="TesteSombrio"
        component={TesteSombrio}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{}}
      />
    </>
  );
};
