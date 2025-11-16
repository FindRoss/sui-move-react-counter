import { Button, Container } from "@radix-ui/themes";
import { useState } from "react";
import ClipLoader from "react-spinners/ClipLoader";
import { useNetworkVariable } from "./networkConfig";
import { useSignAndExecuteTransaction, useSuiClient } from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";


export function CreateCounter({
  onCreated,
}: {
  onCreated: (id: string) => void;
}) {
  const [waitingForTxn] = useState(false);
  const counterPackageId = useNetworkVariable("counterPackageId"); // TODO: get from network config
  const suiClient = useSuiClient();
  const {
    mutate: signAndExecute,
  } = useSignAndExecuteTransaction();

  function create() {
    const tx = new Transaction();

    tx.moveCall({
      arguments: [],
      target: `${counterPackageId}::counter::create`,
    });

    signAndExecute(
      {
        transaction: tx
      },
      {
        onSuccess: async ({ digest }) => {
          const { effects } = await suiClient.waitForTransaction({
            digest,
            options: {
              showEffects: true
            },
          });

          onCreated(effects?.created?.[0]?.reference?.objectId!);
        }
      }
    )
  }

  return (
    <Container>
      <Button
        size="3"
        onClick={() => {
          create();
        }}
        disabled={waitingForTxn}
      >
        {waitingForTxn ? <ClipLoader size={20} /> : "Create Counter"}
      </Button>
    </Container>
  );
}